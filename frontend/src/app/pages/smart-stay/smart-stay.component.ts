import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking.service';
import { SmartStayService } from '../../services/smart-stay.service';
import { FavouriteService } from '../../services/favourite.service';
import { NotificationService } from '../../services/notification.service';
import { BookingResponse } from '../../models/booking.model';
import { FavouriteResponse, ItinerarySlot, NearbyPlace, PlaceCategory } from '../../models/smart-stay.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { calculateDaysBetween, getTodayIso } from '../../core/date.utils';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-smart-stay',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <section class="companion-hero">
      <div class="container">
        <span class="companion-kicker">SMART STAY COMPANION – Explore Beyond Your Hotel</span>
        @if (booking) {
          <h1>Welcome to {{ booking.hotelLocation }}, {{ booking.customerName }}</h1>
          <p class="hero-sub">
            Your curated local guide around <strong>{{ booking.hotelName }}</strong>.
            Distances and travel durations below are approximate estimates for trip planning.
          </p>

          <div class="context-strip">
            <div class="ctx-item">
              <small>Booked Hotel</small>
              <strong>{{ booking.hotelName }}</strong>
            </div>
            <div class="ctx-item">
              <small>Destination</small>
              <strong>{{ booking.hotelLocation }}</strong>
            </div>
            <div class="ctx-item">
              <small>Check-in</small>
              <strong>{{ booking.checkIn }}</strong>
            </div>
            <div class="ctx-item">
              <small>Check-out</small>
              <strong>{{ booking.checkOut }}</strong>
            </div>
            <div class="ctx-item arrival-pill">
              <small>Days Until Arrival</small>
              <strong>{{ arrivalCountdownLabel }}</strong>
            </div>
          </div>
        } @else {
          <h1>Smart Stay Companion</h1>
          <p class="hero-sub">Connect a confirmed booking to explore curated attractions, local dining, and essentials.</p>
        }
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        @if (loading) {
          <app-loading-spinner message="Loading your Smart Stay Companion..." />
        } @else if (errorMessage) {
          <div class="card empty-context">
            <h2>No Active Stay Selected</h2>
            <p class="alert alert-error">{{ errorMessage }}</p>
            <div class="empty-actions">
              <a routerLink="/manage-booking" class="btn btn-primary">Retrieve Existing Booking</a>
              <a routerLink="/hotels" class="btn btn-outline">Browse Hotels</a>
            </div>
          </div>
        } @else if (booking) {
          <!-- Hotel Amenities Section -->
          <div class="section-card card">
            <div class="card-head">
              <div>
                <h2>Available Facilities at {{ booking.hotelName }}</h2>
                <p>Amenities included for your stay in {{ booking.roomCategory }}</p>
              </div>
              <a routerLink="/favourites" class="btn btn-outline btn-sm">
                View Saved Places ({{ savedPlaceFavMap.size }})
              </a>
            </div>
            <div class="amenities-row">
              @for (amenity of booking.hotelAmenities; track amenity) {
                <span class="amenity-badge">✓ {{ amenity }}</span>
              }
            </div>
          </div>

          <!-- Rule-Based 1-Day Mini Travel Itinerary -->
          @if (itinerary.length > 0) {
            <div class="section-card card itinerary-section">
              <div class="card-head">
                <div>
                  <span class="rule-badge">Curated 1-Day Sample Plan • Rule-Based from Seeded Places</span>
                  <h2>Suggested Day Itinerary Near Your Hotel</h2>
                </div>
              </div>
              <div class="itinerary-grid">
                @for (slot of itinerary; track slot.timeOfDay) {
                  <div class="itinerary-card">
                    <span class="time-pill">{{ slot.timeOfDay }}</span>
                    <h3>{{ slot.place.name }}</h3>
                    <p class="slot-title">{{ slot.title }}</p>
                    <p class="slot-note">{{ slot.note }}</p>
                    <small class="slot-addr">📍 {{ slot.place.address }}</small>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Category Filter Tabs -->
          <div class="places-header">
            <div>
              <h2>Explore Nearby Places</h2>
              <p class="muted">Filter landmarks, food spots, shopping hubs, transit, and medical essentials.</p>
            </div>
            <div class="filter-pills" role="tablist" aria-label="Nearby place categories">
              @for (tab of categoryTabs; track tab.value) {
                <button
                  type="button"
                  class="pill-btn"
                  [class.active]="activeCategory === tab.value"
                  (click)="selectCategory(tab.value)"
                >
                  {{ tab.label }}
                </button>
              }
            </div>
          </div>

          @if (loadingPlaces) {
            <app-loading-spinner message="Filtering nearby places..." />
          } @else if (places.length === 0) {
            <div class="card empty-places">
              <p>No places found in this category for {{ booking.hotelName }}.</p>
              <button type="button" class="btn btn-outline" (click)="selectCategory('ALL')">Show All Places</button>
            </div>
          } @else {
            <div class="places-grid">
              @for (place of places; track place.id) {
                <article class="place-card card">
                  <div class="place-img-wrap">
                    <img [src]="place.imageUrl" [alt]="place.name" loading="lazy" />
                    <span class="cat-badge">{{ formatCategory(place.category) }}</span>
                  </div>
                  <div class="place-body">
                    <h3>{{ place.name }}</h3>
                    <p class="place-desc">{{ place.description }}</p>

                    <div class="place-meta">
                      <span>📏 Approx. {{ place.approximateDistanceKm }} km</span>
                      <span>⏱️ Est. {{ place.estimatedTravelTime }}</span>
                    </div>
                    <p class="place-addr">📍 {{ place.address }}</p>

                    <div class="place-footer">
                      <button
                        type="button"
                        class="btn btn-sm"
                        [class.btn-primary]="isPlaceSaved(place.id)"
                        [class.btn-outline]="!isPlaceSaved(place.id)"
                        (click)="togglePlaceFavourite(place)"
                      >
                        {{ isPlaceSaved(place.id) ? '♥ Saved in Favourites' : '♡ Save Place' }}
                      </button>
                    </div>
                  </div>
                </article>
              }
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: [`
    .companion-hero {
      background: linear-gradient(135deg, var(--primary), #153e5c 60%, #0f766e);
      color: #ffffff;
      padding: 44px 0 48px;
    }
    .companion-kicker {
      display: inline-block;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.25);
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.76rem;
      letter-spacing: 0.05em;
      font-weight: 700;
      margin-bottom: 12px;
    }
    .companion-hero h1 {
      color: #ffffff;
      font-size: clamp(1.75rem, 3.3vw, 2.5rem);
      margin-bottom: 8px;
    }
    .hero-sub {
      color: #dbe8f3;
      max-width: 720px;
      margin: 0 0 24px;
    }
    .context-strip {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 12px;
    }
    .ctx-item {
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.18);
      padding: 12px 14px;
      border-radius: 10px;
    }
    .ctx-item small {
      display: block;
      font-size: 0.74rem;
      color: #c8d9e8;
    }
    .ctx-item strong {
      font-size: 0.96rem;
      color: #ffffff;
    }
    .arrival-pill {
      background: rgba(200, 109, 68, 0.9);
      border-color: transparent;
    }
    .section-card {
      padding: 24px;
      margin-bottom: 24px;
    }
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 16px;
    }
    .card-head h2 {
      font-size: 1.45rem;
      margin-bottom: 4px;
    }
    .card-head p {
      margin: 0;
      color: var(--text-muted);
      font-size: 0.9rem;
    }
    .amenities-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .amenity-badge {
      background: var(--teal-soft);
      color: var(--teal);
      padding: 6px 13px;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .rule-badge {
      display: inline-block;
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--accent);
      margin-bottom: 6px;
    }
    .itinerary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .itinerary-card {
      padding: 18px;
      border-radius: 12px;
      background: var(--bg-canvas);
      border: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .time-pill {
      align-self: flex-start;
      background: var(--primary);
      color: #ffffff;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .itinerary-card h3 {
      margin: 4px 0 0;
      font-size: 1.12rem;
    }
    .slot-title {
      margin: 0;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--teal);
    }
    .slot-note {
      margin: 0;
      font-size: 0.86rem;
      color: var(--text-muted);
    }
    .slot-addr {
      color: var(--text-muted);
      font-size: 0.78rem;
      margin-top: auto;
      padding-top: 6px;
    }
    .places-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 16px;
      margin: 12px 0 20px;
    }
    .places-header h2 {
      font-size: 1.65rem;
      margin-bottom: 4px;
    }
    .muted { margin: 0; color: var(--text-muted); }
    .filter-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .pill-btn {
      border: 1px solid var(--border);
      background: #ffffff;
      color: var(--primary);
      padding: 8px 15px;
      border-radius: 999px;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .pill-btn.active {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }
    .places-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .place-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .place-img-wrap {
      position: relative;
      height: 170px;
      background: var(--bg-muted);
    }
    .place-img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .cat-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(15, 41, 66, 0.88);
      color: #ffffff;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 600;
    }
    .place-body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex: 1;
    }
    .place-body h3 {
      margin: 0;
      font-size: 1.15rem;
    }
    .place-desc {
      margin: 0;
      font-size: 0.88rem;
      color: var(--text-muted);
      flex: 1;
    }
    .place-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 0.83rem;
      font-weight: 600;
      color: var(--primary);
      background: var(--bg-muted);
      padding: 8px 11px;
      border-radius: 8px;
    }
    .place-addr {
      margin: 0;
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .place-footer {
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }
    .btn-sm { padding: 8px 13px; font-size: 0.85rem; }
    .empty-context, .empty-places {
      padding: 36px 24px;
      text-align: center;
    }
    .empty-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      margin-top: 18px;
    }
    @media (max-width: 1024px) {
      .context-strip { grid-template-columns: repeat(2, 1fr); }
      .itinerary-grid, .places-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .context-strip, .itinerary-grid, .places-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class SmartStayComponent implements OnInit {
  booking: BookingResponse | null = null;
  places: NearbyPlace[] = [];
  allPlacesForItinerary: NearbyPlace[] = [];
  itinerary: ItinerarySlot[] = [];
  savedPlaceFavMap = new Map<number, FavouriteResponse>();

  loading = true;
  loadingPlaces = false;
  errorMessage = '';

  activeCategory: PlaceCategory | 'ALL' = 'ALL';
  categoryTabs: { label: string; value: PlaceCategory | 'ALL' }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Attractions', value: 'ATTRACTIONS' },
    { label: 'Restaurants', value: 'RESTAURANTS' },
    { label: 'Shopping', value: 'SHOPPING' },
    { label: 'Transport', value: 'TRANSPORT' },
    { label: 'Essentials', value: 'ESSENTIALS' }
  ];

  constructor(
    private route: ActivatedRoute,
    private bookingService: BookingService,
    private smartStayService: SmartStayService,
    private favouriteService: FavouriteService,
    private notificationService: NotificationService
  ) {}

  get arrivalCountdownLabel(): string {
    if (!this.booking) {
      return '';
    }
    const diff = calculateDaysBetween(getTodayIso(), this.booking.checkIn);
    if (diff <= 0) {
      return 'Arriving Today';
    }
    return diff === 1 ? '1 day remaining' : `${diff} days remaining`;
  }

  ngOnInit(): void {
    const ref = this.route.snapshot.queryParamMap.get('reference');
    const email = this.route.snapshot.queryParamMap.get('email');

    if (ref && email) {
      this.bookingService.getBooking(ref, email).subscribe({
        next: b => this.initCompanion(b),
        error: err => {
          this.errorMessage = extractApiErrorMessage(err, 'Unable to load booking for Smart Stay Companion.');
          this.loading = false;
        }
      });
      return;
    }

    const latest = this.bookingService.getLatestBooking();
    if (latest) {
      this.initCompanion(latest);
    } else {
      this.errorMessage = 'Please complete a booking or retrieve your reservation to open Smart Stay Companion.';
      this.loading = false;
    }
  }

  private initCompanion(booking: BookingResponse): void {
    this.booking = booking;
    this.favouriteService.setActiveEmail(booking.customerEmail);

    this.smartStayService.getNearbyPlaces(booking.hotelId, 'ALL').subscribe({
      next: list => {
        this.allPlacesForItinerary = list;
        this.places = list;
        this.itinerary = this.smartStayService.buildRuleBasedItinerary(list);
        this.loading = false;
      },
      error: err => {
        this.errorMessage = extractApiErrorMessage(err, 'Failed to load nearby places.');
        this.loading = false;
      }
    });

    this.refreshSavedPlaces(booking.customerEmail);
  }

  selectCategory(category: PlaceCategory | 'ALL'): void {
    if (!this.booking) {
      return;
    }
    this.activeCategory = category;
    this.loadingPlaces = true;
    this.smartStayService.getNearbyPlaces(this.booking.hotelId, category).subscribe({
      next: list => {
        this.places = list;
        this.loadingPlaces = false;
      },
      error: err => {
        this.notificationService.show(extractApiErrorMessage(err), 'error');
        this.loadingPlaces = false;
      }
    });
  }

  isPlaceSaved(placeId: number): boolean {
    return this.savedPlaceFavMap.has(placeId);
  }

  togglePlaceFavourite(place: NearbyPlace): void {
    if (!this.booking) {
      return;
    }
    const existing = this.savedPlaceFavMap.get(place.id);
    if (existing) {
      this.favouriteService.removeFavourite(existing.id, this.booking.customerEmail).subscribe({
        next: () => {
          this.savedPlaceFavMap.delete(place.id);
          this.notificationService.show(`Removed ${place.name} from favourites.`, 'info');
        },
        error: err => this.notificationService.show(extractApiErrorMessage(err), 'error')
      });
      return;
    }

    this.favouriteService.addFavourite({
      customerEmail: this.booking.customerEmail,
      hotelId: this.booking.hotelId,
      nearbyPlaceId: place.id,
      favouriteType: 'NEARBY_PLACE'
    }).subscribe({
      next: saved => {
        this.savedPlaceFavMap.set(place.id, saved);
        this.notificationService.show(`Saved ${place.name} to My Favourites!`, 'success');
      },
      error: err => this.notificationService.show(extractApiErrorMessage(err), 'error')
    });
  }

  formatCategory(cat: PlaceCategory): string {
    return cat.charAt(0) + cat.slice(1).toLowerCase();
  }

  private refreshSavedPlaces(email: string): void {
    this.favouriteService.getFavourites(email).subscribe({
      next: favs => {
        this.savedPlaceFavMap.clear();
        for (const f of favs) {
          if (f.favouriteType === 'NEARBY_PLACE' && f.nearbyPlaceId != null) {
            this.savedPlaceFavMap.set(f.nearbyPlaceId, f);
          }
        }
      }
    });
  }
}
