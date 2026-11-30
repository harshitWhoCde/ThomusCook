import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HotelService } from '../../services/hotel.service';
import { FavouriteService } from '../../services/favourite.service';
import { NotificationService } from '../../services/notification.service';
import { AvailabilityResponse, HotelDetail, Room } from '../../models/hotel.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { getOffsetDateIso, getTodayIso } from '../../core/date.utils';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-hotel-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <section class="page-section">
      <div class="container">
        <a routerLink="/hotels" class="back-link">← Back to Explore Hotels</a>

        @if (loadingHotel) {
          <app-loading-spinner message="Loading hotel details..." />
        } @else if (hotelError) {
          <div class="alert alert-error">{{ hotelError }}</div>
        } @else if (hotel) {
          <div class="details-header">
            <div>
              <div class="meta-row">
                <span class="badge badge-neutral">{{ hotel.location }}</span>
                <span class="rating-tag">★ {{ hotel.rating | number:'1.1-1' }} Verified Stay</span>
              </div>
              <h1>{{ hotel.name }}</h1>
              <p class="address">{{ hotel.address }}</p>
            </div>
            <button type="button" class="btn btn-outline" (click)="saveHotelToFavourites()">
              {{ isHotelSaved ? '♥ Saved to Favourites' : '♡ Save Hotel' }}
            </button>
          </div>

          <!-- Multi-photo Gallery -->
          <div class="gallery-wrap">
            <div class="gallery-main card">
              <img [src]="selectedImageUrl" [alt]="hotel.name" />
              @if (selectedCaption) {
                <span class="gallery-caption">{{ selectedCaption }}</span>
              }
            </div>
            <div class="gallery-thumbs">
              @for (img of galleryImages; track img.url) {
                <button
                  type="button"
                  class="thumb-btn"
                  [class.active]="selectedImageUrl === img.url"
                  (click)="selectImage(img.url, img.caption)"
                >
                  <img [src]="img.url" [alt]="img.caption" />
                  <span>{{ img.caption }}</span>
                </button>
              }
            </div>
          </div>

          <div class="details-layout">
            <div class="details-main">
              <div class="info-card card">
                <h2>About This Property</h2>
                <p class="description">{{ hotel.description }}</p>

                <h3>Hotel Amenities</h3>
                <div class="amenities-grid">
                  @for (amenity of hotel.amenities; track amenity) {
                    <div class="amenity-item">✓ {{ amenity }}</div>
                  }
                </div>
              </div>

              @if (selectedRoom) {
                <div class="info-card card">
                  <div class="room-head">
                    <div>
                      <span class="room-kicker">Available Room Category</span>
                      <h2>{{ selectedRoom.roomCategory }}</h2>
                    </div>
                    <div class="room-price">
                      <span class="price-num">₹{{ selectedRoom.pricePerNight | number:'1.0-0' }}</span>
                      <small>/ night</small>
                    </div>
                  </div>
                  <p class="description">{{ selectedRoom.description }}</p>
                  <div class="room-specs">
                    <span>👥 Max Capacity: {{ selectedRoom.capacity }} guests</span>
                    <span>🛏️ Total Inventory: {{ selectedRoom.totalRooms }} rooms</span>
                  </div>
                </div>
              }
            </div>

            <!-- Sticky Availability & Booking Card -->
            <aside class="availability-card card">
              <h3>Check Live Availability</h3>
              <p class="avail-sub">Select your dates to query real-time MySQL room inventory.</p>

              <form [formGroup]="dateForm" (ngSubmit)="checkAvailability()" class="avail-form">
                <div class="form-group">
                  <label class="form-label" for="det-checkin">Check-in Date</label>
                  <input
                    id="det-checkin"
                    type="date"
                    class="form-control"
                    formControlName="checkIn"
                    [min]="todayIso"
                    (change)="checkAvailability()"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label" for="det-checkout">Check-out Date</label>
                  <input
                    id="det-checkout"
                    type="date"
                    class="form-control"
                    formControlName="checkOut"
                    [min]="dateForm.get('checkIn')?.value || todayIso"
                    (change)="checkAvailability()"
                  />
                </div>

                <button type="submit" class="btn btn-outline" [disabled]="checkingAvailability">
                  {{ checkingAvailability ? 'Checking...' : 'Refresh Availability' }}
                </button>
              </form>

              @if (availabilityError) {
                <div class="alert alert-error" style="margin-top: 14px;">{{ availabilityError }}</div>
              } @else if (availability) {
                <div class="avail-result" [class.sold-out]="!availability.available">
                  <div class="avail-status">
                    @if (availability.available) {
                      <span class="badge badge-confirmed">
                        ✓ {{ availability.availableRooms }} of {{ availability.totalRooms }} rooms available
                      </span>
                    } @else {
                      <span class="badge badge-cancelled">
                        Sold out for selected dates
                      </span>
                    }
                  </div>

                  <div class="breakdown-rows">
                    <div class="row">
                      <span>₹{{ availability.pricePerNight | number:'1.0-0' }} × {{ availability.numberOfNights }} night(s)</span>
                      <strong class="price-num">₹{{ availability.subtotalAmount | number:'1.2-2' }}</strong>
                    </div>
                    @if (availability.taxAmount > 0) {
                      <div class="row">
                        <span>Estimated Taxes</span>
                        <span class="price-num">₹{{ availability.taxAmount | number:'1.2-2' }}</span>
                      </div>
                    }
                    <div class="row total-row">
                      <span>Estimated Total</span>
                      <strong class="price-num">₹{{ availability.estimatedTotalAmount | number:'1.2-2' }}</strong>
                    </div>
                  </div>
                </div>
              }

              <button
                type="button"
                class="btn btn-accent book-btn"
                [disabled]="!availability || !availability.available || checkingAvailability"
                (click)="proceedToBooking()"
              >
                Book Now
              </button>
              <small class="backend-note">Final booking price is verified by the backend.</small>
            </aside>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: 18px;
      color: var(--primary);
      font-weight: 600;
      font-size: 0.92rem;
    }
    .details-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 22px;
    }
    .meta-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
    }
    .rating-tag {
      font-weight: 600;
      color: var(--accent);
      font-size: 0.9rem;
    }
    .details-header h1 {
      font-size: clamp(1.8rem, 3.2vw, 2.5rem);
      margin-bottom: 4px;
    }
    .address {
      margin: 0;
      color: var(--text-muted);
    }
    .gallery-wrap {
      display: grid;
      grid-template-columns: 2.3fr 1fr;
      gap: 14px;
      margin-bottom: 28px;
    }
    .gallery-main {
      position: relative;
      height: 390px;
      overflow: hidden;
    }
    .gallery-main img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .gallery-caption {
      position: absolute;
      bottom: 14px;
      left: 14px;
      background: rgba(15, 41, 66, 0.85);
      color: #ffffff;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.82rem;
    }
    .gallery-thumbs {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .thumb-btn {
      position: relative;
      border: 2px solid transparent;
      border-radius: 12px;
      overflow: hidden;
      padding: 0;
      cursor: pointer;
      background: var(--bg-muted);
      height: 189px;
      text-align: left;
    }
    .thumb-btn.active {
      border-color: var(--accent);
    }
    .thumb-btn img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .thumb-btn span {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 6px 8px;
      background: linear-gradient(transparent, rgba(15, 41, 66, 0.86));
      color: #ffffff;
      font-size: 0.74rem;
      font-weight: 500;
    }
    .details-layout {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 24px;
      align-items: start;
    }
    .details-main {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .info-card {
      padding: 24px;
    }
    .info-card h2 {
      font-size: 1.45rem;
      margin-bottom: 10px;
    }
    .info-card h3 {
      font-size: 1.15rem;
      margin: 22px 0 12px;
    }
    .description {
      color: var(--text-muted);
      margin: 0;
    }
    .amenities-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .amenity-item {
      background: var(--bg-muted);
      padding: 9px 12px;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--primary);
    }
    .room-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 10px;
    }
    .room-kicker {
      font-size: 0.76rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--teal);
      font-weight: 700;
    }
    .room-price {
      text-align: right;
    }
    .room-price span {
      font-size: 1.45rem;
      font-weight: 700;
      color: var(--primary);
    }
    .room-price small {
      color: var(--text-muted);
      margin-left: 3px;
    }
    .room-specs {
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--border);
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--primary);
    }
    .availability-card {
      padding: 24px;
      position: sticky;
      top: 90px;
    }
    .availability-card h3 {
      margin-bottom: 4px;
      font-size: 1.35rem;
    }
    .avail-sub {
      margin: 0 0 18px;
      font-size: 0.87rem;
      color: var(--text-muted);
    }
    .avail-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .avail-result {
      margin-top: 16px;
      padding: 14px;
      background: var(--bg-muted);
      border-radius: 10px;
    }
    .avail-status {
      margin-bottom: 12px;
    }
    .breakdown-rows {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 0.9rem;
    }
    .breakdown-rows .row {
      display: flex;
      justify-content: space-between;
      gap: 10px;
    }
    .total-row {
      padding-top: 8px;
      border-top: 1px solid var(--border);
      font-size: 1rem;
      color: var(--primary);
    }
    .book-btn {
      width: 100%;
      margin-top: 16px;
      padding: 13px;
      font-size: 1rem;
    }
    .backend-note {
      display: block;
      text-align: center;
      margin-top: 8px;
      color: var(--text-muted);
      font-size: 0.76rem;
    }
    @media (max-width: 960px) {
      .gallery-wrap, .details-layout { grid-template-columns: 1fr; }
      .gallery-thumbs { grid-template-columns: repeat(4, 1fr); }
      .thumb-btn { height: 110px; }
      .availability-card { position: static; }
    }
    @media (max-width: 600px) {
      .gallery-main { height: 250px; }
      .gallery-thumbs { grid-template-columns: repeat(2, 1fr); }
      .amenities-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HotelDetailsComponent implements OnInit {
  todayIso = getTodayIso();
  hotel: HotelDetail | null = null;
  selectedRoom: Room | null = null;
  galleryImages: { url: string; caption: string }[] = [];
  selectedImageUrl = '';
  selectedCaption = '';

  loadingHotel = true;
  hotelError = '';

  dateForm: FormGroup;
  checkingAvailability = false;
  availability: AvailabilityResponse | null = null;
  availabilityError = '';
  isHotelSaved = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private hotelService: HotelService,
    private favouriteService: FavouriteService,
    private notificationService: NotificationService
  ) {
    this.dateForm = this.fb.group({
      checkIn: [getOffsetDateIso(1), Validators.required],
      checkOut: [getOffsetDateIso(3), Validators.required]
    });
  }

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('id'));
    const qCheckIn = this.route.snapshot.queryParamMap.get('checkIn');
    const qCheckOut = this.route.snapshot.queryParamMap.get('checkOut');
    if (qCheckIn && qCheckOut) {
      this.dateForm.patchValue({ checkIn: qCheckIn, checkOut: qCheckOut });
    }

    this.hotelService.getHotelById(idParam).subscribe({
      next: detail => {
        this.hotel = detail;
        this.selectedRoom = detail.rooms[0] ?? null;
        this.galleryImages = detail.images.length > 0
          ? detail.images.map(img => ({ url: img.imageUrl, caption: img.caption || detail.name }))
          : [{ url: detail.imageUrl, caption: detail.name }];
        this.selectedImageUrl = this.galleryImages[0].url;
        this.selectedCaption = this.galleryImages[0].caption;
        this.loadingHotel = false;
        this.checkAvailability();
        this.checkIfSaved(detail.id);
      },
      error: err => {
        this.hotelError = extractApiErrorMessage(err, 'Hotel could not be loaded.');
        this.loadingHotel = false;
      }
    });
  }

  selectImage(url: string, caption: string): void {
    this.selectedImageUrl = url;
    this.selectedCaption = caption;
  }

  checkAvailability(): void {
    if (!this.hotel || !this.selectedRoom) {
      return;
    }
    const { checkIn, checkOut } = this.dateForm.value;
    if (!checkIn || !checkOut) {
      return;
    }

    this.checkingAvailability = true;
    this.availabilityError = '';

    this.hotelService.checkAvailability(this.hotel.id, checkIn, checkOut, this.selectedRoom.id).subscribe({
      next: res => {
        this.availability = res;
        this.checkingAvailability = false;
      },
      error: err => {
        this.availability = null;
        this.availabilityError = extractApiErrorMessage(err, 'Unable to check availability.');
        this.checkingAvailability = false;
      }
    });
  }

  proceedToBooking(): void {
    if (!this.hotel || !this.selectedRoom || !this.availability?.available) {
      return;
    }
    const { checkIn, checkOut } = this.dateForm.value;
    this.router.navigate(['/booking'], {
      queryParams: {
        hotelId: this.hotel.id,
        roomId: this.selectedRoom.id,
        checkIn,
        checkOut
      }
    });
  }

  saveHotelToFavourites(): void {
    if (!this.hotel) {
      return;
    }
    let email = this.favouriteService.getActiveEmail();
    if (!email) {
      const entered = window.prompt('Enter your email to save this hotel:');
      if (!entered || !entered.includes('@')) {
        this.notificationService.show('Valid email is required to save favourites.', 'error');
        return;
      }
      email = entered.trim().toLowerCase();
    }

    this.favouriteService.addFavourite({
      customerEmail: email,
      hotelId: this.hotel.id,
      favouriteType: 'HOTEL'
    }).subscribe({
      next: () => {
        this.isHotelSaved = true;
        this.notificationService.show(`${this.hotel!.name} saved to My Favourites.`, 'success');
      },
      error: err => {
        this.notificationService.show(extractApiErrorMessage(err), 'error');
      }
    });
  }

  private checkIfSaved(hotelId: number): void {
    const email = this.favouriteService.getActiveEmail();
    if (!email) {
      return;
    }
    this.favouriteService.getFavourites(email).subscribe({
      next: list => {
        this.isHotelSaved = list.some(f => f.favouriteType === 'HOTEL' && f.hotelId === hotelId);
      }
    });
  }
}
