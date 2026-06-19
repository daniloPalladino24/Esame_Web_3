import { ChangeDetectionStrategy, Component, inject, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap, catchError, finalize } from 'rxjs/operators';
import { of, Subscription } from 'rxjs';

import { UsersApiService } from '../../core/api/users-api.service';
import { UserSearchResult } from '../../core/api/models/user.types';

@Component({
  selector: 'app-search',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatInputModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './search.html',
  styleUrl: './search.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Search implements OnInit, OnDestroy {
  private readonly usersApi = inject(UsersApiService);

  protected readonly searchControl = new FormControl('');
  protected readonly results = signal<UserSearchResult[]>([]);
  protected readonly isSearching = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly hasSearched = signal(false);

  private sub!: Subscription;

  ngOnInit(): void {
    this.sub = this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        if (!query || query.trim().length === 0) {
          this.results.set([]);
          this.hasSearched.set(false);
          return of([]);
        }

        this.isSearching.set(true);
        this.error.set(null);
        this.hasSearched.set(true);

        return this.usersApi.search(query.trim()).pipe(
          catchError(() => {
            this.error.set('Errore durante la ricerca');
            return of([]);
          }),
          finalize(() => this.isSearching.set(false))
        );
      })
    ).subscribe(results => {
      this.results.set(results);
    });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }
}
