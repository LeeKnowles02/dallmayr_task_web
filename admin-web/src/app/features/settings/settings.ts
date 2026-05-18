import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../shared/components/toast/toast.service';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly toast = inject(ToastService);

  currentPassword = '';
  newPassword     = '';
  confirmPassword = '';

  readonly showCurrent = signal(false);
  readonly showNew     = signal(false);
  readonly showConfirm = signal(false);

  updatePassword(): void {
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      this.toast.error('Please fill in all password fields.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.toast.error('New passwords do not match.');
      return;
    }
    this.toast.success('Security credentials updated successfully.');
    this.currentPassword = '';
    this.newPassword     = '';
    this.confirmPassword = '';
  }
}
