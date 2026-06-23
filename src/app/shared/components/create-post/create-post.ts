import { Component, inject, output, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';

import { MediaApiService } from '../../../core/api/media-api.service';
import { PostsApiService } from '../../../core/api/posts-api.service';
import { extractHttpErrorMessage } from '../../../core/http/extract-http-error-message';

interface CreatePostFormModel {
  text: string;
}

@Component({
  selector: 'app-create-post',
  imports: [
    FormField,
    FormRoot,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './create-post.html',
  styleUrl: './create-post.css',
})
export class CreatePostComponent {
  private readonly mediaApi = inject(MediaApiService);
  private readonly postsApi = inject(PostsApiService);

  readonly postCreated = output<void>();

  protected readonly model = signal<CreatePostFormModel>({
    text: '',
  });

  protected readonly selectedImage = signal<File | null>(null);
  protected readonly selectedImageUrl = signal<string | null>(null);
  protected readonly fileError = signal<string | null>(null);
  protected readonly uploading = signal(false);

  protected readonly form = form(
    this.model,
    (post) => {
      required(post.text, { message: 'Inserisci il testo del post.' });
      maxLength(post.text, 500, { message: 'Il post non può superare i 500 caratteri.' });
    },
    {
      submission: {
        action: async () => {
          if (this.fileError()) {
            return {
              kind: 'serverError',
              message: this.fileError() ?? 'Seleziona un file valido.',
            };
          }

          try {
            let imageUrl: string | null = null;
            const file = this.selectedImage();

            if (file) {
              this.uploading.set(true);
              const uploadedImage = await firstValueFrom(this.mediaApi.uploadPostImage(file));
              imageUrl = uploadedImage.url;
            }

            await firstValueFrom(
              this.postsApi.create({
                text: this.model().text,
                imageUrl,
              }),
            );

            this.postCreated.emit();
            this.form().reset({ text: '' });
            this.removeImage();

            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: extractHttpErrorMessage(
                error,
                'Upload immagine o creazione post non riusciti.',
              ),
            };
          } finally {
            this.uploading.set(false);
          }
        },
        onInvalid: (field) => {
          field().errorSummary()[0]?.fieldTree().focusBoundControl();
        },
      },
    },
  );

  protected onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      this.removeImage();
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.removeImage();
      this.fileError.set('Seleziona un file immagine valido.');
      input.value = '';
      return;
    }

    this.selectedImage.set(file);
    this.selectedImageUrl.set(URL.createObjectURL(file));
    this.fileError.set(null);
    input.value = '';
  }

  protected removeImage(): void {
    const url = this.selectedImageUrl();
    if (url) {
      URL.revokeObjectURL(url);
    }
    this.selectedImage.set(null);
    this.selectedImageUrl.set(null);
    this.fileError.set(null);
  }
}
