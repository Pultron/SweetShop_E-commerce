import { Injectable, signal } from '@angular/core';

export type NotifyType = 'success' | 'error' | 'info' | 'welcome';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  readonly message = signal('');
  readonly type = signal<NotifyType>('info');
  private timeoutId?: number;

  show(message: string, type: NotifyType = 'info'): void {
    this.message.set(message);
    this.type.set(type);

    if (this.timeoutId) {
      window.clearTimeout(this.timeoutId);
    }

    this.timeoutId = window.setTimeout(() => {
      this.message.set('');
    }, 3200);
  }
}
