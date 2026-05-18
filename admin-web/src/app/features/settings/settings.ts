import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ToastService } from '../../shared/components/toast/toast.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, DatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly toast = inject(ToastService);
  readonly auth          = inject(AuthService);

  currentPassword = '';
  newPassword     = '';
  confirmPassword = '';

  readonly saving      = signal(false);
  readonly showCurrent = signal(false);
  readonly showNew     = signal(false);
  readonly showConfirm = signal(false);

  get initials(): string {
    const name = this.auth.currentUser()?.fullName ?? '';
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  updatePassword(): void {
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.toast.error('Please fill in all password fields.');
      return;
    }
    if (this.newPassword.length < 8) {
      this.toast.error('New password must be at least 8 characters.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.toast.error('New passwords do not match.');
      return;
    }

    this.saving.set(true);
    this.auth.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: () => {
        this.toast.success('Password updated successfully.');
        this.currentPassword = '';
        this.newPassword     = '';
        this.confirmPassword = '';
        this.saving.set(false);
      },
      error: (err) => {
        const message = err?.error?.message ?? 'Failed to update password.';
        this.toast.error(message);
        this.saving.set(false);
      },
    });
  }
}
