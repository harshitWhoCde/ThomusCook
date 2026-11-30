import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HotelService } from '../../services/hotel.service';
import { BookingService } from '../../services/booking.service';
import { FavouriteService } from '../../services/favourite.service';
import { NotificationService } from '../../services/notification.service';
import { AvailabilityResponse, HotelDetail, Room } from '../../models/hotel.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { getOffsetDateIso, getTodayIso } from '../../core/date.utils';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <section class="page-section">
      <div class="container">
        @if (hotel) {
          <a [routerLink]="['/hotels', hotel.id]" class="back-link">← Back to {{ hotel.name }}</a>
        } @else {
          <a routerLink="/hotels" class="back-link">← Back to Hotels</a>
        }

        <h1>Complete Your Reservation</h1>
        <p class="subtitle">Review your stay dates and enter guest details. Pricing is verified by the backend.</p>

        @if (loading) {
          <app-loading-spinner message="Preparing booking form..." />
        } @else if (loadError) {
          <div class="alert alert-error">{{ loadError }}</div>
        } @else if (hotel && room) {
          <div class="booking-grid">
            <form [formGroup]="bookingForm" (ngSubmit)="submitBooking()" class="booking-form card">
              <h2>Guest &amp; Stay Information</h2>

              @if (submitError) {
                <div class="alert alert-error">{{ submitError }}</div>
              }

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="cust-name">Full Name *</label>
                  <input
                    id="cust-name"
                    type="text"
                    class="form-control"
                    formControlName="customerName"
                    placeholder="e.g. Aarav Sharma"
                  />
                  @if (showError('customerName')) {
                    <span class="field-error">Please enter your full name (at least 2 characters).</span>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label" for="cust-email">Email Address *</label>
                  <input
                    id="cust-email"
                    type="email"
                    class="form-control"
                    formControlName="customerEmail"
                    placeholder="e.g. aarav@example.com"
                  />
                  @if (showError('customerEmail')) {
                    <span class="field-error">Please enter a valid email address.</span>
                  }
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="book-checkin">Check-in Date *</label>
                  <input
                    id="book-checkin"
                    type="date"
                    class="form-control"
                    formControlName="checkIn"
                    [min]="todayIso"
                    (change)="refreshAvailability()"
                  />
                  @if (showError('checkIn')) {
                    <span class="field-error">Check-in date is required.</span>
                  }
                </div>

                <div class="form-group">
                  <label class="form-label" for="book-checkout">Check-out Date *</label>
                  <input
                    id="book-checkout"
                    type="date"
                    class="form-control"
                    formControlName="checkOut"
                    [min]="bookingForm.get('checkIn')?.value || todayIso"
                    (change)="refreshAvailability()"
                  />
                  @if (showError('checkOut')) {
                    <span class="field-error">Check-out date is required.</span>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="book-rooms">Number of Rooms</label>
                <input
                  id="book-rooms"
                  type="number"
                  class="form-control"
                  formControlName="numberOfRooms"
                  readonly
                />
                <small class="hint">One room per booking reservation. Guest capacity: up to {{ room.capacity }} guests.</small>
              </div>

              @if (availabilityError) {
                <div class="alert alert-error">{{ availabilityError }}</div>
              } @else if (availability && !availability.available) {
                <div class="alert alert-warning">
                  Sorry, all {{ availability.totalRooms }} rooms in this category are booked for your selected dates.
                  Please choose different dates.
                </div>
              }

              <button
                type="submit"
                class="btn btn-accent submit-btn"
                [disabled]="submitting || checkingAvailability || !availability?.available"
              >
                {{ submitting ? 'Confirming Reservation...' : 'Confirm & Book Room' }}
              </button>
            </form>

            <!-- Price Breakdown Summary -->
            <aside class="summary-card card">
              <div class="summary-hotel">
                <img [src]="hotel.imageUrl" [alt]="hotel.name" />
                <div>
                  <span class="loc-tag">{{ hotel.location }}</span>
                  <h3>{{ hotel.name }}</h3>
                  <p>{{ room.roomCategory }}</p>
                </div>
              </div>

              <div class="summary-divider"></div>

              <h4>Backend Price Breakdown</h4>
              @if (checkingAvailability) {
                <p class="muted">Calculating authoritative stay breakdown...</p>
              } @else if (availability) {
                <div class="price-rows">
                  <div class="price-row">
                    <span>Price per night</span>
                    <strong class="price-num">₹{{ availability.pricePerNight | number:'1.2-2' }}</strong>
                  </div>
                  <div class="price-row">
                    <span>Number of nights</span>
                    <strong>{{ availability.numberOfNights }}</strong>
                  </div>
                  <div class="price-row">
                    <span>Number of rooms</span>
                    <strong>1</strong>
                  </div>
                  <div class="price-row">
                    <span>Room subtotal</span>
                    <strong class="price-num">₹{{ availability.subtotalAmount | number:'1.2-2' }}</strong>
                  </div>
                  @if (availability.taxAmount > 0) {
                    <div class="price-row">
                      <span>Applicable taxes ({{ availability.taxRate * 100 | number:'1.0-0' }}%)</span>
                      <strong class="price-num">₹{{ availability.taxAmount | number:'1.2-2' }}</strong>
                    </div>
                  } @else {
                    <div class="price-row">
                      <span>Applicable taxes</span>
                      <span>Included / ₹0.00</span>
                    </div>
                  }
                  <div class="price-row total">
                    <span>Final Booking Amount</span>
                    <strong class="price-num">₹{{ availability.estimatedTotalAmount | number:'1.2-2' }}</strong>
                  </div>
                </div>

                <div class="avail-pill-wrap">
                  @if (availability.available) {
                    <span class="badge badge-confirmed">
                      ✓ {{ availability.availableRooms }} room(s) available right now
                    </span>
                  } @else {
                    <span class="badge badge-cancelled">No rooms available</span>
                  }
                </div>
              }

              <p class="security-note">
                Price calculation and inventory locking are enforced atomically on the StayScape Spring Boot backend.
              </p>
            </aside>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: 14px;
      color: var(--primary);
      font-weight: 600;
      font-size: 0.92rem;
    }
    h1 {
      font-size: 2.1rem;
      margin-bottom: 4px;
    }
    .subtitle {
      margin: 0 0 26px;
      color: var(--text-muted);
    }
    .booking-grid {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 24px;
      align-items: start;
    }
    .booking-form {
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .booking-form h2 {
      font-size: 1.4rem;
      margin-bottom: 4px;
    }
    .form-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
    }
    .hint {
      color: var(--text-muted);
      font-size: 0.78rem;
    }
    .submit-btn {
      padding: 13px;
      font-size: 1rem;
      margin-top: 4px;
    }
    .summary-card {
      padding: 22px;
      position: sticky;
      top: 90px;
    }
    .summary-hotel {
      display: flex;
      gap: 14px;
      align-items: center;
    }
    .summary-hotel img {
      width: 84px;
      height: 84px;
      border-radius: 10px;
      object-fit: cover;
      flex-shrink: 0;
    }
    .loc-tag {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--accent);
    }
    .summary-hotel h3 {
      margin: 2px 0;
      font-size: 1.15rem;
    }
    .summary-hotel p {
      margin: 0;
      font-size: 0.85rem;
      color: var(--teal);
      font-weight: 600;
    }
    .summary-divider {
      height: 1px;
      background: var(--border);
      margin: 18px 0;
    }
    .summary-card h4 {
      margin: 0 0 12px;
      color: var(--primary);
    }
    .price-rows {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 0.92rem;
    }
    .price-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      color: var(--text-muted);
    }
    .price-row strong {
      color: var(--text-main);
    }
    .price-row.total {
      margin-top: 6px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      font-size: 1.08rem;
      color: var(--primary);
    }
    .price-row.total strong {
      color: var(--primary);
      font-size: 1.18rem;
    }
    .avail-pill-wrap {
      margin-top: 16px;
    }
    .security-note {
      margin: 16px 0 0;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .muted {
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    @media (max-width: 900px) {
      .booking-grid, .form-row { grid-template-columns: 1fr; }
      .summary-card { position: static; }
    }
  `]
})
export class BookingComponent implements OnInit {
  todayIso = getTodayIso();
  bookingForm: FormGroup;
  hotel: HotelDetail | null = null;
  room: Room | null = null;
  availability: AvailabilityResponse | null = null;

  loading = true;
  loadError = '';
  checkingAvailability = false;
  availabilityError = '';
  submitting = false;
  submitError = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private hotelService: HotelService,
    private bookingService: BookingService,
    private favouriteService: FavouriteService,
    private notificationService: NotificationService
  ) {
    this.bookingForm = this.fb.group({
      customerName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      customerEmail: [this.favouriteService.getActiveEmail(), [Validators.required, Validators.email]],
      checkIn: [getOffsetDateIso(1), Validators.required],
      checkOut: [getOffsetDateIso(3), Validators.required],
      numberOfRooms: [1, [Validators.required, Validators.min(1), Validators.max(1)]]
    });
  }

  ngOnInit(): void {
    const qp = this.route.snapshot.queryParamMap;
    const hotelId = Number(qp.get('hotelId'));
    const roomId = Number(qp.get('roomId'));
    const checkIn = qp.get('checkIn') || getOffsetDateIso(1);
    const checkOut = qp.get('checkOut') || getOffsetDateIso(3);

    this.bookingForm.patchValue({ checkIn, checkOut });

    if (!hotelId) {
      this.loadError = 'Please select a hotel before starting a booking.';
      this.loading = false;
      return;
    }

    this.hotelService.getHotelById(hotelId).subscribe({
      next: detail => {
        this.hotel = detail;
        this.room = detail.rooms.find(r => r.id === roomId) ?? detail.rooms[0] ?? null;
        if (!this.room) {
          this.loadError = 'No room category found for this hotel.';
        } else {
          this.refreshAvailability();
        }
        this.loading = false;
      },
      error: err => {
        this.loadError = extractApiErrorMessage(err, 'Could not load hotel for booking.');
        this.loading = false;
      }
    });
  }

  refreshAvailability(): void {
    if (!this.hotel || !this.room) {
      return;
    }
    const { checkIn, checkOut } = this.bookingForm.value;
    if (!checkIn || !checkOut) {
      return;
    }

    this.checkingAvailability = true;
    this.availabilityError = '';
    this.hotelService.checkAvailability(this.hotel.id, checkIn, checkOut, this.room.id).subscribe({
      next: res => {
        this.availability = res;
        this.checkingAvailability = false;
      },
      error: err => {
        this.availability = null;
        this.availabilityError = extractApiErrorMessage(err);
        this.checkingAvailability = false;
      }
    });
  }

  showError(controlName: string): boolean {
    const ctrl = this.bookingForm.get(controlName);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  submitBooking(): void {
    if (this.bookingForm.invalid || !this.hotel || !this.room) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitError = '';
    const v = this.bookingForm.value;

    this.bookingService.createBooking({
      customerName: v.customerName.trim(),
      customerEmail: v.customerEmail.trim(),
      hotelId: this.hotel.id,
      roomId: this.room.id,
      checkIn: v.checkIn,
      checkOut: v.checkOut,
      numberOfRooms: 1
    }).subscribe({
      next: booking => {
        this.submitting = false;
        this.favouriteService.setActiveEmail(booking.customerEmail);
        this.notificationService.show('Booking confirmed! Reference: ' + booking.bookingReference, 'success');
        this.router.navigate(['/booking-confirmation'], {
          queryParams: {
            reference: booking.bookingReference,
            email: booking.customerEmail
          }
        });
      },
      error: err => {
        this.submitting = false;
        this.submitError = extractApiErrorMessage(err, 'Unable to complete booking.');
        this.refreshAvailability();
      }
    });
  }
}
