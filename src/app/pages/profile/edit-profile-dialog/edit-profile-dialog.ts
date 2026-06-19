import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

import { UsersApiService } from '../../../core/api/users-api.service';
import { MediaApiService } from '../../../core/api/media-api.service';
import { UserPrivate, UpdateProfileRequest } from '../../../core/api/models/user.types';
import { extractHttpErrorMessage } from '../../../core/http/extract-http-error-message';

interface EditProfileModel {
  bio: string;
}

@Component({
  selector: 'app-edit-profile-dialog',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    FormField,
    FormRoot
  ],
  templateUrl: './edit-profile-dialog.html',
  styleUrl: './edit-profile-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditProfileDialog {
  private readonly dialogRef = inject(MatDialogRef<EditProfileDialog>);
  private readonly usersApi = inject(UsersApiService);
  private readonly mediaApi = inject(MediaApiService);
  
  readonly data = inject<UserPrivate>(MAT_DIALOG_DATA);

  protected readonly model = signal<EditProfileModel>({
    bio: this.data.bio || ''
  });

  protected readonly selectedAvatar = signal<File | null>(null);
  protected readonly selectedAvatarUrl = signal<string | null>(this.data.avatarUrl);
  protected readonly fileError = signal<string | null>(null);
  protected readonly uploading = signal(false);

  protected readonly form = form(
    this.model,
    () => {
      // Nessuna validazione obbligatoria per bio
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
            this.uploading.set(true);
            let finalAvatarUrl = this.selectedAvatarUrl();
            const file = this.selectedAvatar();

            if (file) {
              const uploadedImage = await firstValueFrom(this.mediaApi.uploadAvatar(file));
              finalAvatarUrl = uploadedImage.url;
            }

            const payload: UpdateProfileRequest = {
              bio: this.model().bio,
              avatarUrl: finalAvatarUrl
            };

            const updatedUser = await firstValueFrom(this.usersApi.updateMe(payload));
            this.dialogRef.close(updatedUser);
            
            return;
          } catch (error: unknown) {
            return {
              kind: 'serverError',
              message: extractHttpErrorMessage(
                error,
                'Aggiornamento profilo fallito.'
              ),
            };
          } finally {
            this.uploading.set(false);
          }
        }
      }
    }
  );

  protected onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      return; // mantieni quello precedente
    }

    if (!file.type.startsWith('image/')) {
      this.fileError.set('Seleziona un file immagine valido.');
      input.value = '';
      return;
    }

    this.selectedAvatar.set(file);
    this.selectedAvatarUrl.set(URL.createObjectURL(file));
    this.fileError.set(null);
  }

  protected removeAvatar(): void {
    const file = this.selectedAvatar();
    if (file) {
      URL.revokeObjectURL(this.selectedAvatarUrl()!);
    }
    this.selectedAvatar.set(null);
    this.selectedAvatarUrl.set(null);
    this.fileError.set(null);
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
