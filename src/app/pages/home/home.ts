import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../core/auth/auth.service';
import { PostsApiService } from '../../core/api/posts-api.service';
import { FeedService } from './feed.service';
import { CreatePostComponent } from '../../shared/components/create-post/create-post';
import { PostComponent } from '../../shared/components/post/post';

@Component({
  selector: 'app-home',
  imports: [CreatePostComponent, PostComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly feedService = inject(FeedService);
  private readonly postsApi = inject(PostsApiService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly feedPosts = this.feedService.posts;
  protected readonly isFeedLoading = this.feedService.isLoading;
  protected readonly feedError = this.feedService.error;
  protected readonly isFeedEmpty = this.feedService.isEmpty;

  ngOnInit(): void {
    this.feedService.loadFeed();
  }

  protected reloadFeed(): void {
    this.feedService.loadFeed();
  }

  protected onPostCreated(): void {
    this.reloadFeed();
  }

  protected async onPostDeleted(postId: string): Promise<void> {
    try {
      await firstValueFrom(this.postsApi.remove(postId));
      this.feedService.removePost(postId);
    } catch (error) {
      console.error('Errore durante l\'eliminazione del post', error);
    }
  }

  protected async onLikeToggled(postId: string): Promise<void> {
    const post = this.feedPosts().find(p => p.id === postId);
    if (!post) return;

    const wasLiked = post.isLiked;
    const newLikesCount = wasLiked ? post.likesCount - 1 : post.likesCount + 1;

    // Aggiornamento ottimistico
    this.feedService.updatePost(postId, { isLiked: !wasLiked, likesCount: newLikesCount });

    try {
      if (wasLiked) {
        await firstValueFrom(this.postsApi.unlike(postId));
      } else {
        await firstValueFrom(this.postsApi.like(postId));
      }
    } catch (error) {
      // Rollback in caso di errore
      this.feedService.updatePost(postId, { isLiked: wasLiked, likesCount: post.likesCount });
      console.error('Errore durante il like/unlike del post', error);
    }
  }
}
