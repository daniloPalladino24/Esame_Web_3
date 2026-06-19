import { computed, inject, Injectable, signal } from '@angular/core';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, finalize, switchMap } from 'rxjs/operators';

import { UsersApiService } from '../../core/api/users-api.service';
import { Post } from '../../core/api/models/post.types';
import { UserPrivate, UserPublic } from '../../core/api/models/user.types';
import { extractHttpErrorMessage } from '../../core/http/extract-http-error-message';
import { AuthService } from '../../core/auth/auth.service';

export interface ProfileData {
  user: UserPrivate | UserPublic;
  posts: Post[];
  isMe: boolean;
}

@Injectable()
export class ProfileService {
  private readonly usersApi = inject(UsersApiService);
  private readonly authService = inject(AuthService);

  private readonly state = signal<ProfileData | null>(null);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly data = this.state.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly isEmpty = computed(
    () => !this.isLoading() && this.error() === null && this.data() === null,
  );

  loadProfile(userId?: string): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    const isMe = !userId || userId === this.authService.currentUser()?.id;
    let userReq$: Observable<UserPrivate | UserPublic>;
    if (isMe) {
      userReq$ = this.usersApi.getMe();
    } else {
      userReq$ = this.usersApi.getById(userId!);
    }

    userReq$.pipe(
      switchMap((user) => {
        return forkJoin({
          user: of(user),
          posts: this.usersApi.getPosts(user.id)
        });
      }),
      catchError((error) => {
        this.errorState.set(extractHttpErrorMessage(error, 'Impossibile caricare il profilo.'));
        throw error;
      }),
      finalize(() => {
        this.loadingState.set(false);
      })
    ).subscribe(({ user, posts }) => {
      this.state.set({ user, posts, isMe });
    });
  }

  updateLocalUser(changes: Partial<UserPrivate>): void {
    this.state.update(current => {
      if (!current || !current.isMe) return current;
      return {
        ...current,
        user: { ...current.user, ...changes } as UserPrivate
      };
    });
  }

  updateLocalFollowing(isFollowing: boolean): void {
    this.state.update(current => {
      if (!current || current.isMe) return current;
      const user = current.user as UserPublic;
      const followersDiff = isFollowing ? 1 : -1;
      return {
        ...current,
        user: { ...user, isFollowing, followersCount: user.followersCount + followersDiff }
      };
    });
  }

  removePost(postId: string): void {
    this.state.update(current => {
      if (!current) return current;
      return {
        ...current,
        posts: current.posts.filter(p => p.id !== postId)
      };
    });
  }

  updatePost(postId: string, changes: Partial<Post>): void {
    this.state.update(current => {
      if (!current) return current;
      return {
        ...current,
        posts: current.posts.map(p => p.id === postId ? { ...p, ...changes } : p)
      };
    });
  }
}
