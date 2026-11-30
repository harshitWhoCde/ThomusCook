import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { NotificationService } from '../../services/notification.service';
import { BookingResponse } from '../../models/booking.model';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-manage-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-section">
      <div class="container manage-wrap">
        <div class="page-head">
          <h1>Manage Your Booking</h1>
          <p>Retrieve your reservation using both your booking reference and booking email address.</p>
        </div>

        <form [formGroup]="lookupForm" (ngSubmit)="lookupBooking()" class="lookup-card card">
          <div class="lookup-grid">
            <div class="form-group">
              <label class="form-label" for="mb-ref">Booking Reference *</label>
              <input
                id="mb-ref"
                type="text"
                class="form-control"
                formControlName="reference"
                placeholder="e.g. STAY-2026-AB12CD"
              />
              @if (showError('reference')) {
                <span class="field-error">Booking reference is required.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label" for="mb-email">Email Address *</label>
              <input
                id="mb-email"
                type="email"
                class="form-control"
                formControlName="email"
                placeholder="e.g. aarav@example.com"
              />
              @if (showError('email')) {
                <span class="field-error">Please enter a valid email address.</span>
              }
            </div>

            <div class="lookup-submit">
              <button type="submit" class="btn btn-primary" [disabled]="loading">
                {{ loading ? 'Searching...' : 'Retrieve Booking' }}
              </button>
            </div>
          </div>

          @if (lookupError) {
            <div class="alert alert-error" style="margin-top: 16px;">{{ lookupError }}</div>
          }
        </form>

        @if (booking) {
          <div class="booking-detail card">
            <div class="detail-top">
              <div>
                <span class="badge"
                      [class.badge-confirmed]="booking.bookingStatus === 'CONFIRMED'"
                      [class.badge-cancelled]="booking.bookingStatus === 'CANCELLED'">
                  {{ booking.bookingStatus }}
                </span>
                <h2>{{ booking.hotelName }}</h2>
                <p class="muted">{{ booking.hotelLocation }} • {{ booking.roomCategory }}</p>
              </div>
              <div class="ref-chip">
                <small>Reference</small>
                <strong>{{ booking.bookingReference }}</strong>
              </div>
            </div>

            <div class="details-grid">
              <div><span class="lbl">Guest Name</span><strong>{{ booking.customerName }}</strong></div>
              <div><span class="lbl">Email</span><strong>{{ booking.customerEmail }}</strong></div>
              <div><span class="lbl">Check-in</span><strong>{{ booking.checkIn }}</strong></div>
              <div><span class="lbl">Check-out</span><strong>{{ booking.checkOut }}</strong></div>
              <div><span class="lbl">Duration</span><strong>{{ booking.numberOfNights }} night(s) • {{ booking.numberOfRooms }} room(s)</strong></div>
              <div><span class="lbl">Total Amount</span><strong class="price-num">₹{{ booking.totalAmount | number:'1.2-2' }}</strong></div>
            </div>

            @if (cancelSuccessMessage) {
              <div class="alert alert-success">{{ cancelSuccessMessage }}</div>
            }
            @if (cancelErrorMessage) {
              <div class="alert alert-error">{{ cancelErrorMessage }}</div>
            }

            <div class="detail-actions">
              @if (booking.bookingStatus === 'CONFIRMED') {
                <a
                  [routerLink]="['/smart-stay']"
                  [queryParams]="{ reference: booking.bookingReference, email: booking.customerEmail }"
                  class="btn btn-accent"
                >
                  Explore Your Stay →
                </a>

                @if (!confirmingCancel) {
                  <button type="button" class="btn btn-danger" (click)="confirmingCancel = true">
                    Cancel Booking
                  </button>
                }
              } @else {
                <span class="cancelled-note">
                  This reservation has been cancelled and its room capacity has been released.
                </span>
              }
            </div>

            @if (confirmingCancel && booking.bookingStatus === 'CONFIRMED') {
              <div class="confirm-cancel-box">
                <p>
                  <strong>Confirm Cancellation?</strong> Cancelling <code>{{ booking.bookingReference }}</code>
                  will update its status to <strong>CANCELLED</strong> and release the room for other guests.
                </p>
                <div class="confirm-cancel-btns">
                  <button
                    type="button"
                    class="btn btn-outline"
                    [disabled]="cancelling"
                    (click)="confirmingCancel = false"
                  >
                    Keep Reservation
                  </button>
                  <button
                    type="button"
                    class="btn btn-danger"
                    [disabled]="cancelling"
                    (click)="confirmCancellation()"
                  >
                    {{ cancelling ? 'Cancelling...' : 'Yes, Cancel Booking' }}
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .manage-wrap {
      max-width: 860px;
    }
    .page-head {
      margin-bottom: 22px;
    }
    .page-head h1 {
      font-size: 2.1rem;
      margin-bottom: 4px;
    }
    .page-head p {
      margin: 0;
      color: var(--text-muted);
    }
    .lookup-card {
      padding: 24px;
      margin-bottom: 24px;
    }
    .lookup-grid {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 14px;
      align-items: end;
    }
    .lookup-submit button {
      height: 43px;
      white-space: nowrap;
    }
    .booking-detail {
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .detail-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 14px;
    }
    .detail-top h2 {
      margin: 8px 0 4px;
      font-size: 1.55rem;
    }
    .muted { margin: 0; color: var(--text-muted); }
    .ref-chip {
      background: var(--bg-muted);
      padding: 10px 16px;
      border-radius: 10px;
      text-align: right;
    }
    .ref-chip small {
      display: block;
      font-size: 0.72rem;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .details-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      padding: 18px;
      background: var(--bg-canvas);
      border-radius: 12px;
      border: 1px solid var(--border);
    }
    .details-grid .lbl {
      display: block;
      font-size: 0.76rem;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
    .detail-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .cancelled-note {
      font-size: 0.9rem;
      color: var(--text-muted);
      font-weight: 500;
    }
    .confirm-cancel-box {
      padding: 18px;
      border-radius: 12px;
      background: var(--danger-soft);
      border: 1px solid #fecaca;
    }
    .confirm-cancel-box p {
      margin: 0 0 12px;
      color: #7f1d1d;
    }
    .confirm-cancel-btns {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    @media (max-width: 720px) {
      .lookup-grid, .details-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ManageBookingComponent {
  lookupForm: FormGroup;
  booking: BookingResponse | null = null;
  loading = false;
  lookupError = '';

  confirmingCancel = false;
  cancelling = false;
  cancelSuccessMessage = '';
  cancelErrorMessage = '';

  constructor(
    private fb: FormBuilder,
    private bookingService: BookingService,
    private notificationService: NotificationService
  ) {
    const latest = this.bookingService.getLatestBooking();
    this.lookupForm = this.fb.group({
      reference: [latest?.bookingReference ?? '', [Validators.required]],
      email: [latest?.customerEmail ?? '', [Validators.required, Validators.email]]
    });
  }

  showError(field: string): boolean {
    const ctrl = this.lookupForm.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  lookupBooking(): void {
    if (this.lookupForm.invalid) {
      this.lookupForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.lookupError = '';
    this.cancelSuccessMessage = '';
    this.cancelErrorMessage = '';
    this.confirmingCancel = false;

    const { reference, email } = this.lookupForm.value;
    this.bookingService.getBooking(reference, email).subscribe({
      next: data => {
        this.booking = data;
        this.loading = false;
      },
      error: err => {
        this.booking = null;
        this.lookupError = extractApiErrorMessage(err, 'Could not find a booking matching those details.');
        this.loading = false;
      }
    });
  }

  confirmCancellation(): void {
    if (!this.booking) {
      return;
    }

    this.cancelling = true;
    this.cancelErrorMessage = '';
    this.bookingService.cancelBooking(this.booking.bookingReference, this.booking.customerEmail).subscribe({
      next: updated => {
        this.booking = updated;
        this.cancelling = false;
        this.confirmingCancel = false;
        this.cancelSuccessMessage = `Booking ${updated.bookingReference} was cancelled successfully.`;
        this.notificationService.show('Booking cancelled successfully.', 'success');
      },
      error: err => {
        this.cancelling = false;
        this.cancelErrorMessage = extractApiErrorMessage(err, 'Unable to cancel booking.');
      }
    });
  }
}
