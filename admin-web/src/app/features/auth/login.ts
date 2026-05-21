import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth   = inject(AuthService);
  private readonly router = inject(Router);

  email    = '';
  password = '';

  readonly showPassword = signal(false);
  readonly isLoading    = signal(false);
  readonly errorMessage = signal('');

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.errorMessage.set('Please enter your email and password.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        if (res.role !== 'Admin') {
          this.auth.clearSession();
          this.isLoading.set(false);
          this.errorMessage.set(
            'This portal is for administrators only. Technicians should use the mobile app.',
          );
          return;
        }

        this.auth.loadCurrentUser().subscribe({
          next: () => {
            this.isLoading.set(false);
            this.router.navigate(['/dashboard']);
          },
          error: () => {
            this.auth.clearSession();
            this.isLoading.set(false);
            this.errorMessage.set('Could not load your profile. Please try again.');
          },
        });
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err.status === 401 ? 'Invalid email or password.' : 'Server error. Please try again.'
        );
      },
    });
  }
}
