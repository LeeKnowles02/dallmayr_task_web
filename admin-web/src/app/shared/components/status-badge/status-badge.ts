import { Component, Input } from '@angular/core';
import { EnumLabelPipe } from '../../pipes/enum-label.pipe';

type BadgeVariant = 'status' | 'priority';

@Component({
  selector: 'app-status-badge',
  imports: [EnumLabelPipe],
  template: `<span [class]="badgeClass">{{ value | enumLabel }}</span>`,
})
export class StatusBadge {
  @Input({ required: true }) value = '';
  @Input() variant: BadgeVariant = 'status';

  get badgeClass(): string {
    const base = 'badge';
    const key  = this.value?.toLowerCase().replace(/\s/g, '-') ?? '';
    return `${base} badge-${key}`;
  }
}
