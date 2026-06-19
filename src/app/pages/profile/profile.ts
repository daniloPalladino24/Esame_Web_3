import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Subscription } from 'rxjs';

import { ProfileService } from './profile.service';

@Component({
  selector: 'app-profile',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  providers: [ProfileService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Profile implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly profileService = inject(ProfileService);

  protected readonly profileData = this.profileService.data;
  protected readonly isLoading = this.profileService.isLoading;
  protected readonly error = this.profileService.error;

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
}
