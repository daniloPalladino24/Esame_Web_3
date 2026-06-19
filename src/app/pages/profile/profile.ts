import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom, Subscription } from 'rxjs';

import { ProfileService } from './profile.service';
import { UsersApiService } from '../../core/api/users-api.service';
import { PostsApiService } from '../../core/api/posts-api.service';
import { PostComponent } from '../../shared/components/post/post';
import { EditProfileDialog } from './edit-profile-dialog/edit-profile-dialog';
import { UserPublic } from '../../core/api/models/user.types';

@Component({
  selector: 'app-profile',
  imports: [MatButtonModule, MatIconModule, PostComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  providers: [ProfileService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly profileService = inject(ProfileService);
  private readonly usersApi = inject(UsersApiService);
  private readonly postsApi = inject(PostsApiService);
  private readonly dialog = inject(MatDialog);

  // Read-only signals representing the state of the active profile
  protected readonly profileData = this.profileService.data;
  protected readonly isLoading = this.profileService.isLoading;
  protected readonly error = this.profileService.error;

  // Subscription reference to watch path changes (e.g. self-profile vs other user profiles)
  private routeSub!: Subscription;

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const userId = params.get('id');
      this.profileService.loadProfile(userId || undefined);
    });
  }

  ngOnDestroy(): void {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  protected reloadProfile(): void {
    const userId = this.route.snapshot.paramMap.get('id');
    this.profileService.loadProfile(userId || undefined);
  }

  protected openEditDialog(): void {
    const data = this.profileData();
    if (!data || !data.isMe) return;

    const dialogRef = this.dialog.open(EditProfileDialog, {
      width: '500px',
      data: data.user
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.profileService.updateLocalUser(result);
      }
    });
  }

  protected async toggleFollow(): Promise<void> {
    const data = this.profileData();
    if (!data || data.isMe) return;

    const user = data.user as UserPublic;
    const isFollowing = user.isFollowing;

    // Aggiornamento ottimistico
    this.profileService.updateLocalFollowing(!isFollowing);

    try {
      if (isFollowing) {
        await firstValueFrom(this.usersApi.unfollow(user.id));
      } else {
        await firstValueFrom(this.usersApi.follow(user.id));
      }
    } catch (error) {
      // Rollback
      this.profileService.updateLocalFollowing(isFollowing);
      console.error('Errore durante il follow/unfollow', error);
    }
  }

  protected async onPostDeleted(postId: string): Promise<void> {
    try {
      await firstValueFrom(this.postsApi.remove(postId));
      this.profileService.removePost(postId);
    } catch (error) {
      console.error('Errore durante l\'eliminazione del post', error);
    }
  }

  protected async onLikeToggled(postId: string): Promise<void> {
    const data = this.profileData();
    if (!data) return;

    const post = data.posts.find(p => p.id === postId);
    if (!post) return;

    const wasLiked = post.isLiked;
    const newLikesCount = wasLiked ? post.likesCount - 1 : post.likesCount + 1;

    this.profileService.updatePost(postId, { isLiked: !wasLiked, likesCount: newLikesCount });

    try {
      if (wasLiked) {
        await firstValueFrom(this.postsApi.unlike(postId));
      } else {
        await firstValueFrom(this.postsApi.like(postId));
      }
    } catch (error) {
      this.profileService.updatePost(postId, { isLiked: wasLiked, likesCount: post.likesCount });
      console.error('Errore durante il like/unlike del post', error);
    }
  }
}
