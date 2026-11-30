import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of (notificationService.toasts$ | async) ?? []; track toast.id) {
        <div class="toast" [class]="'toast toast-' + toast.type">
          <span>{{ toast.text }}</span>
          <button type="button" class="toast-close" (click)="notificationService.dismiss(toast.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 360px;
    }
    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      color: #ffffff;
      font-size: 0.9rem;
      font-weight: 500;
      box-shadow: var(--shadow-lg);
    }
    .toast-success { background: var(--teal); }
    .toast-error { background: var(--danger); }
    .toast-info { background: var(--primary); }
    .toast-close {
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 1.2rem;
      cursor: pointer;
      line-height: 1;
    }
  `]
})
export class ToastContainerComponent {
  constructor(public notificationService: NotificationService) {}
}
