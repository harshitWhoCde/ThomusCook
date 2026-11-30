import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HotelService } from '../../services/hotel.service';
import { HotelSummary } from '../../models/hotel.model';
import { HotelCardComponent } from '../../components/hotel-card/hotel-card.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { getOffsetDateIso, getTodayIso } from '../../core/date.utils';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, HotelCardComponent, LoadingSpinnerComponent],
  template: `
    <section class="hero">
      <div class="container hero-content">
        <span class="hero-kicker">Curated Indian Stays • Real-Time Room Availability</span>
        <h1>Find Your Perfect Stay.</h1>
        <p class="hero-subtitle">
          Discover handpicked properties across Mumbai, Goa, Pune, Jaipur, and Manali — complete with
          transparent pricing and your post-booking Smart Stay Companion.
        </p>

        <form [formGroup]="searchForm" (ngSubmit)="onSearch()" class="search-panel card">
          <div class="search-grid">
            <div class="form-group">
              <label class="form-label" for="home-location">Destination / City</label>
              <input
                id="home-location"
                type="text"
                class="form-control"
                formControlName="location"
                placeholder="e.g. Mumbai, Goa, Jaipur"
                list="destination-options"
              />
              <datalist id="destination-options">
                @for (dest of destinations; track dest.name) {
                  <option [value]="dest.name"></option>
                }
              </datalist>
            </div>

            <div class="form-group">
              <label class="form-label" for="home-checkin">Check-in</label>
              <input
                id="home-checkin"
                type="date"
                class="form-control"
                formControlName="checkIn"
                [min]="todayIso"
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="home-checkout">Check-out</label>
              <input
                id="home-checkout"
                type="date"
                class="form-control"
                formControlName="checkOut"
                [min]="searchForm.get('checkIn')?.value || todayIso"
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="home-guests">Guests</label>
              <select id="home-guests" class="form-control" formControlName="guests">
                <option [value]="1">1 Guest</option>
                <option [value]="2">2 Guests</option>
                <option [value]="3">3 Guests</option>
                <option [value]="4">4 Guests</option>
              </select>
            </div>

            <div class="search-submit">
              <button type="submit" class="btn btn-accent search-btn">Search Hotels</button>
            </div>
          </div>

          @if (dateError) {
            <p class="field-error" style="margin: 10px 0 0;">{{ dateError }}</p>
          }
        </form>
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Featured Destinations</h2>
            <p class="section-sub">Explore iconic coastlines, heritage palaces, and Himalayan retreats.</p>
          </div>
          <a routerLink="/hotels" class="btn btn-outline">View All Stays</a>
        </div>

        <div class="dest-grid">
          @for (dest of destinations; track dest.name) {
            <a [routerLink]="['/hotels']" [queryParams]="{ location: dest.name }" class="dest-card card">
              <img [src]="dest.image" [alt]="dest.name" loading="lazy" />
              <div class="dest-overlay">
                <span class="dest-tag">{{ dest.tagline }}</span>
                <h3>{{ dest.name }}</h3>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <section class="page-section muted-band">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Recommended Hotels</h2>
            <p class="section-sub">Live properties loaded directly from our MySQL inventory.</p>
          </div>
        </div>

        @if (loading) {
          <app-loading-spinner message="Loading recommended hotels..." />
        } @else if (errorMessage) {
          <div class="alert alert-error">{{ errorMessage }}</div>
        } @else {
          <div class="hotels-grid">
            @for (hotel of recommendedHotels; track hotel.id) {
              <app-hotel-card
                [hotel]="hotel"
                [checkIn]="searchForm.get('checkIn')?.value"
                [checkOut]="searchForm.get('checkOut')?.value"
              />
            }
          </div>
        }
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Popular Hotel Amenities</h2>
            <p class="section-sub">Thoughtful comforts included across our curated collection.</p>
          </div>
        </div>

        <div class="amenities-grid">
          @for (item of popularAmenities; track item.title) {
            <div class="amenity-box card">
              <span class="amenity-icon">{{ item.icon }}</span>
              <div>
                <h4>{{ item.title }}</h4>
                <p>{{ item.desc }}</p>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="page-section muted-band">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Why Choose StayScape</h2>
            <p class="section-sub">Engineered for transparent pricing, reliable inventory, and effortless local discovery.</p>
          </div>
        </div>

        <div class="why-grid">
          @for (pillar of whyChooseUs; track pillar.title) {
            <div class="why-card card">
              <span class="why-badge">{{ pillar.badge }}</span>
              <h3>{{ pillar.title }}</h3>
              <p>{{ pillar.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      background: linear-gradient(125deg, rgba(15, 41, 66, 0.92), rgba(24, 58, 90, 0.84)),
                  url('/images/hotels/mumbai.svg') center/cover no-repeat;
      color: #ffffff;
      padding: 68px 0 82px;
    }
    .hero-kicker {
      display: inline-block;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.25);
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 0.8rem;
      letter-spacing: 0.04em;
      margin-bottom: 16px;
    }
    .hero h1 {
      color: #ffffff;
      font-size: clamp(2.1rem, 4.4vw, 3.35rem);
      margin-bottom: 12px;
      line-height: 1.12;
    }
    .hero-subtitle {
      max-width: 660px;
      font-size: 1.06rem;
      color: #dbe6f0;
      margin: 0 0 28px;
    }
    .search-panel {
      padding: 20px;
      color: var(--text-main);
      box-shadow: var(--shadow-lg);
    }
    .search-grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 0.9fr auto;
      gap: 14px;
      align-items: end;
    }
    .search-btn {
      width: 100%;
      height: 43px;
      white-space: nowrap;
    }
    .section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 24px;
    }
    .section-head h2 {
      font-size: 1.85rem;
      margin-bottom: 4px;
    }
    .section-sub {
      margin: 0;
      color: var(--text-muted);
    }
    .muted-band {
      background: var(--bg-muted);
    }
    .dest-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 16px;
    }
    .dest-card {
      position: relative;
      height: 210px;
      overflow: hidden;
      transition: transform 0.2s ease;
    }
    .dest-card:hover {
      transform: translateY(-4px);
    }
    .dest-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .dest-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(15, 41, 66, 0.85) 5%, transparent 65%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 16px;
      color: #ffffff;
    }
    .dest-overlay h3 {
      color: #ffffff;
      margin: 2px 0 0;
      font-size: 1.25rem;
    }
    .dest-tag {
      font-size: 0.74rem;
      opacity: 0.9;
    }
    .hotels-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
    }
    .amenities-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .amenity-box {
      padding: 18px;
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }
    .amenity-icon {
      font-size: 1.5rem;
      line-height: 1;
      background: var(--bg-muted);
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .amenity-box h4 {
      margin: 0 0 4px;
      color: var(--primary);
      font-size: 1rem;
    }
    .amenity-box p {
      margin: 0;
      font-size: 0.86rem;
      color: var(--text-muted);
    }
    .why-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
    }
    .why-card {
      padding: 22px;
    }
    .why-badge {
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--accent);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 8px;
    }
    .why-card h3 {
      font-size: 1.15rem;
      margin-bottom: 8px;
    }
    .why-card p {
      margin: 0;
      font-size: 0.88rem;
      color: var(--text-muted);
    }
    @media (max-width: 1024px) {
      .search-grid { grid-template-columns: repeat(2, 1fr); }
      .search-submit { grid-column: span 2; }
      .dest-grid { grid-template-columns: repeat(3, 1fr); }
      .hotels-grid, .amenities-grid { grid-template-columns: repeat(2, 1fr); }
      .why-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .search-grid, .dest-grid, .hotels-grid, .amenities-grid, .why-grid {
        grid-template-columns: 1fr;
      }
      .search-submit { grid-column: span 1; }
    }
  `]
})
export class HomeComponent implements OnInit {
  todayIso = getTodayIso();
  searchForm: FormGroup;
  recommendedHotels: HotelSummary[] = [];
  loading = true;
  errorMessage = '';
  dateError = '';

  destinations = [
    { name: 'Mumbai', tagline: 'Harbour & Heritage', image: '/images/hotels/mumbai.svg' },
    { name: 'Goa', tagline: 'Palm Coastlines', image: '/images/hotels/goa.svg' },
    { name: 'Pune', tagline: 'Garden Sanctuary', image: '/images/hotels/pune.svg' },
    { name: 'Jaipur', tagline: 'Royal Pink City', image: '/images/hotels/jaipur.svg' },
    { name: 'Manali', tagline: 'Alpine Chalets', image: '/images/hotels/manali.svg' }
  ];

  popularAmenities = [
    { icon: '📶', title: 'High-Speed Wi-Fi', desc: 'Seamless connectivity across rooms, lounges, and workspaces.' },
    { icon: '🏊', title: 'Infinity & Courtyard Pools', desc: 'Relaxing poolside decks designed for sunlit afternoon breaks.' },
    { icon: '🍳', title: 'Complimentary Breakfast', desc: 'Fresh regional specialties and artisanal coffee every morning.' },
    { icon: '💆', title: 'Ayurvedic Spa & Wellness', desc: 'Rejuvenating therapies after city sightseeing or coastal treks.' },
    { icon: '🏋️', title: 'Fitness & Yoga Studios', desc: 'Modern equipment and peaceful courtyard movement spaces.' },
    { icon: '🚗', title: 'Airport Transfers & Parking', desc: 'Convenient on-site parking and curated arrival assistance.' }
  ];

  whyChooseUs = [
    {
      badge: '01 • Real Inventory',
      title: 'Zero Overbooking Guarantee',
      desc: 'Transactional pessimistic database locking ensures the room you see is reserved exclusively for you.'
    },
    {
      badge: '02 • Transparent Pricing',
      title: 'Backend-Verified Rates',
      desc: 'Exact nightly rates, stay duration, and total breakdowns computed authoritatively on our server.'
    },
    {
      badge: '03 • Smart Stay Companion',
      title: 'Explore Beyond Your Hotel',
      desc: 'Unlock curated landmarks, local dining, essentials, and a 1-day itinerary immediately after booking.'
    },
    {
      badge: '04 • Flexible Plans',
      title: 'Self-Service Management',
      desc: 'Retrieve or cancel your reservation anytime with your booking reference and email.'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private hotelService: HotelService
  ) {
    this.searchForm = this.fb.group({
      location: [''],
      checkIn: [getOffsetDateIso(1), Validators.required],
      checkOut: [getOffsetDateIso(3), Validators.required],
      guests: [2]
    });
  }

  ngOnInit(): void {
    this.hotelService.getAllHotels('rating_desc').subscribe({
      next: hotels => {
        this.recommendedHotels = hotels.slice(0, 3);
        this.loading = false;
      },
      error: err => {
        this.errorMessage = extractApiErrorMessage(err, 'Unable to load recommended hotels.');
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.dateError = '';
    const { location, checkIn, checkOut, guests } = this.searchForm.value;
    if (checkIn && checkIn < this.todayIso) {
      this.dateError = 'Check-in date cannot be in the past.';
      return;
    }
    if (checkIn && checkOut && checkOut <= checkIn) {
      this.dateError = 'Check-out date must be after check-in date.';
      return;
    }

    this.router.navigate(['/hotels'], {
      queryParams: {
        location: location?.trim() || undefined,
        checkIn: checkIn || undefined,
        checkOut: checkOut || undefined,
        guests: guests || undefined
      }
    });
  }
}
