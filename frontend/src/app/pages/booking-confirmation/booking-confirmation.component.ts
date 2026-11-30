import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { NotificationService } from '../../services/notification.service';
import { BookingResponse } from '../../models/booking.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <section class="page-section">
      <div class="container">
        @if (loading) {
          <app-loading-spinner message="Loading booking confirmation..." />
        } @else if (errorMessage) {
          <div class="card error-box">
            <h2>Booking Details Unavailable</h2>
            <p class="alert alert-error">{{ errorMessage }}</p>
            <div style="margin-top: 18px; display: flex; gap: 12px; justify-content: center;">
              <a routerLink="/manage-booking" class="btn btn-primary">Find My Booking</a>
              <a routerLink="/hotels" class="btn btn-outline">Browse Hotels</a>
            </div>
          </div>
        } @else if (booking) {
          <div class="confirm-card card">
            <div class="confirm-banner">
              <span class="check-circle">✓</span>
              <div>
                <span class="badge" [class.badge-confirmed]="booking.bookingStatus === 'CONFIRMED'"
                      [class.badge-cancelled]="booking.bookingStatus === 'CANCELLED'">
                  {{ booking.bookingStatus }}
                </span>
                <h1>Booking Confirmed!</h1>
                <p>Thank you, {{ booking.customerName }}. Your stay at {{ booking.hotelName }} is reserved.</p>
              </div>
            </div>

            <div class="ref-box">
              <div>
                <span class="ref-label">Unique Booking Reference</span>
                <strong class="ref-code">{{ booking.bookingReference }}</strong>
              </div>
              <button type="button" class="btn btn-outline" (click)="copyReference()">
                {{ copied ? '✓ Copied!' : 'Copy Reference' }}
              </button>
            </div>

            <div class="info-grid">
              <div class="info-panel">
                <h3>Hotel &amp; Room</h3>
                <p class="bold">{{ booking.hotelName }}</p>
                <p>{{ booking.hotelLocation }}</p>
                <p class="muted">{{ booking.hotelAddress }}</p>
                <p class="tag">{{ booking.roomCategory }} • {{ booking.numberOfRooms }} Room(s)</p>
              </div>

              <div class="info-panel">
                <h3>Guest &amp; Dates</h3>
                <p class="bold">{{ booking.customerName }}</p>
                <p>{{ booking.customerEmail }}</p>
                <p>Check-in: <strong>{{ booking.checkIn }}</strong></p>
                <p>Check-out: <strong>{{ booking.checkOut }}</strong> ({{ booking.numberOfNights }} night(s))</p>
              </div>
            </div>

            <div class="amount-bar">
              <div>
                <span class="muted">Total Amount (Authoritative Backend Calculation)</span>
                <div class="muted small">
                  ₹{{ booking.pricePerNight | number:'1.2-2' }} × {{ booking.numberOfNights }} night(s)
                  @if (booking.taxAmount > 0) {
                    + ₹{{ booking.taxAmount | number:'1.2-2' }} taxes
                  }
                </div>
              </div>
              <strong class="total-amount price-num">₹{{ booking.totalAmount | number:'1.2-2' }}</strong>
            </div>

            <div class="companion-cta">
              <div>
                <span class="cta-kicker">Smart Stay Companion Unlocked</span>
                <h3>Explore Beyond Your Hotel</h3>
                <p>Discover curated landmarks, local restaurants, essentials, and a 1-day itinerary around {{ booking.hotelName }}.</p>
              </div>
              <div class="cta-actions">
                <a
                  [routerLink]="['/smart-stay']"
                  [queryParams]="{ reference: booking.bookingReference, email: booking.customerEmail }"
                  class="btn btn-accent btn-lg"
                >
                  Explore Your Stay →
                </a>
                <a routerLink="/manage-booking" class="btn btn-outline">Manage Booking</a>
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .confirm-card {
      max-width: 860px;
      margin: 0 auto;
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .confirm-banner {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .check-circle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--teal);
      color: #ffffff;
      font-size: 1.7rem;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .confirm-banner h1 {
      margin: 6px 0 4px;
      font-size: 2rem;
    }
    .confirm-banner p {
      margin: 0;
      color: var(--text-muted);
    }
    .ref-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
      padding: 18px 22px;
      background: var(--bg-muted);
      border: 1px dashed var(--primary);
      border-radius: 12px;
    }
    .ref-label {
      display: block;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }
    .ref-code {
      font-size: 1.45rem;
      letter-spacing: 0.06em;
      color: var(--primary);
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
    }
    .info-panel {
      padding: 18px;
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    .info-panel h3 {
      font-size: 1.05rem;
      margin-bottom: 10px;
    }
    .info-panel p {
      margin: 4px 0;
      font-size: 0.92rem;
    }
    .bold { font-weight: 700; color: var(--primary); }
    .muted { color: var(--text-muted); }
    .small { font-size: 0.82rem; }
    .tag {
      margin-top: 8px !important;
      color: var(--teal);
      font-weight: 600;
    }
    .amount-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding: 18px 22px;
      background: #f5f9f8;
      border: 1px solid #cce7e2;
      border-radius: 12px;
    }
    .total-amount {
      font-size: 1.65rem;
      color: var(--primary);
    }
    .companion-cta {
      padding: 24px;
      border-radius: 14px;
      background: linear-gradient(135deg, var(--primary), #1b4368);
      color: #ffffff;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 18px;
    }
    .cta-kicker {
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #fcd34d;
      font-weight: 700;
    }
    .companion-cta h3 {
      color: #ffffff;
      margin: 4px 0;
      font-size: 1.45rem;
    }
    .companion-cta p {
      margin: 0;
      color: #d6e2ee;
      max-width: 480px;
      font-size: 0.92rem;
    }
    .cta-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .cta-actions .btn-outline {
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.45);
    }
    .cta-actions .btn-outline:hover {
      background: rgba(255, 255, 255, 0.14);
    }
    .btn-lg { padding: 13px 22px; font-size: 1rem; }
    .error-box {
      max-width: 600px;
      margin: 0 auto;
      padding: 32px;
      text-align: center;
    }
    @media (max-width: 720px) {
      .info-grid { grid-template-columns: 1fr; }
      .confirm-card { padding: 20px; }
    }
  `]
})
export class BookingConfirmationComponent implements OnInit {
  booking: BookingResponse | null = null;
  loading = true;
  errorMessage = '';
  copied = false;

  constructor(
    private route: ActivatedRoute,
    private bookingService: BookingService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const reference = this.route.snapshot.queryParamMap.get('reference');
    const email = this.route.snapshot.queryParamMap.get('email');

    if (reference && email) {
      this.bookingService.getBooking(reference, email).subscribe({
        next: data => {
          this.booking = data;
          this.loading = false;
        },
        error: err => {
          this.errorMessage = extractApiErrorMessage(err, 'Unable to load booking confirmation.');
          this.loading = false;
        }
      });
      return;
    }

    const latest = this.bookingService.getLatestBooking();
    if (latest) {
      this.booking = latest;
      this.loading = false;
    } else {
      this.errorMessage = 'No recent booking found. Please retrieve your booking using your reference and email.';
      this.loading = false;
    }
  }

  copyReference(): void {
    if (!this.booking) {
      return;
    }
    navigator.clipboard?.writeText(this.booking.bookingReference).then(() => {
      this.copied = true;
      this.notificationService.show('Booking reference copied to clipboard!', 'success');
      setTimeout(() => (this.copied = false), 2500);
    }).catch(() => {
      this.notificationService.show('Reference: ' + this.booking!.bookingReference, 'info');
    });
  }
}
