import { DatePipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { Post } from '../../../core/api/models/post.types';

@Component({
  selector: 'app-post',
  imports: [
    DatePipe,
    NgOptimizedImage,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  templateUrl: './post.html',
  styleUrl: './post.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostComponent {
  readonly post = input.required<Post>();
  readonly currentUserId = input<string | null>(null);

  readonly likeToggled = output<string>();
  readonly deleted = output<string>();

  protected onLikeClick(): void {
    this.likeToggled.emit(this.post().id);
  }

  protected onDeleteClick(): void {
    if (confirm('Sei sicuro di voler eliminare questo post?')) {
      this.deleted.emit(this.post().id);
    }
  }
}
