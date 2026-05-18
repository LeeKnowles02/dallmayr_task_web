import { Component, inject, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header implements OnDestroy {
  readonly auth    = inject(AuthService);
  private readonly router = inject(Router);

  searchText = '';

  private readonly search$ = new Subject<string>();
  private readonly destroy$ = new Subject<void>();

  constructor() {
    this.search$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$),
    ).subscribe(query => {
      this.router.navigate(['/dashboard'], {
        queryParams: query.trim() ? { search: query.trim() } : {},
      });
    });
  }

  onSearchChange(value: string): void {
    this.search$.next(value);
  }

  onSearchEnter(): void {
    if (this.searchText.trim()) {
      this.router.navigate(['/dashboard'], { queryParams: { search: this.searchText.trim() } });
    }
  }

  clearSearch(): void {
    this.searchText = '';
    this.search$.next('');
  }

  get initials(): string {
    const name = this.auth.currentUser()?.fullName ?? '';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'AU';
  }

  get displayName(): string {
    return this.auth.currentUser()?.fullName ?? 'Admin User';
  }

  get displayRole(): string {
    return this.auth.currentUser()?.role ?? 'Admin';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
