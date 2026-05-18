import { Component, Input } from '@angular/core';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

const PALETTE = [
  '#002147', '#B8860B', '#525E6B', '#1D4ED8',
  '#059669', '#DC2626', '#7C3AED', '#0284C7',
];

@Component({
  selector: 'app-avatar',
  template: `
    <div class="avatar" [class]="'avatar-' + size" [style.background-color]="colour">
      @if (imageUrl) {
        <img [src]="imageUrl" [alt]="name" />
      } @else {
        <span>{{ initials }}</span>
      }
    </div>
  `,
  styleUrl: './avatar.scss',
})
export class Avatar {
  @Input({ required: true }) name = '';
  @Input() imageUrl = '';
  @Input() size: AvatarSize = 'md';

  get initials(): string {
    return this.name
      .split(' ')
      .slice(0, 2)
      .map(w => w[0]?.toUpperCase() ?? '')
      .join('');
  }

  get colour(): string {
    const index = this.name.charCodeAt(0) % PALETTE.length;
    return PALETTE[index];
  }
}
