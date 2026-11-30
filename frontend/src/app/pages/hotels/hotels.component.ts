import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HotelService } from '../../services/hotel.service';
import { FavouriteService } from '../../services/favourite.service';
import { NotificationService } from '../../services/notification.service';
import { HotelSummary } from '../../models/hotel.model';
import { HotelCardComponent } from '../../components/hotel-card/hotel-card.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { getOffsetDateIso, getTodayIso } from '../../core/date.utils';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-hotels',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HotelCardComponent, LoadingSpinnerComponent],
  template: `
    <section class="page-section">
      <div class="container">
        <div class="listing-header">
          <div>
            <h1>Explore Curated Hotels</h1>
            <p class="subtitle">Filter by destination, travel dates, or budget to plan your next stay.</p>
          </div>
          <span class="result-count badge badge-neutral">{{ hotels.length }} {{ hotels.length === 1 ? 'hotel' : 'hotels' }} found</span>
        </div>

        <form [formGroup]="filterForm" (ngSubmit)="applyFilters()" class="filter-bar card">
          <div class="filter-grid">
            <div class="form-group">
              <label class="form-label" for="filter-location">Destination</label>
              <select id="filter-location" class="form-control" formControlName="location" (change)="applyFilters()">
                <option value="">All Destinations</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Goa">Goa</option>
                <option value="Pune">Pune</option>
                <option value="Jaipur">Jaipur</option>
                <option value="Manali">Manali</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="filter-query">Search Hotel</label>
              <input
                id="filter-query"
                type="text"
                class="form-control"
                formControlName="query"
                placeholder="Hotel name or vibe..."
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="filter-checkin">Check-in</label>
              <input
                id="filter-checkin"
                type="date"
                class="form-control"
                formControlName="checkIn"
                [min]="todayIso"
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="filter-checkout">Check-out</label>
              <input
                id="filter-checkout"
                type="date"
                class="form-control"
                formControlName="checkOut"
                [min]="filterForm.get('checkIn')?.value || todayIso"
              />
            </div>

            <div class="form-group">
              <label class="form-label" for="filter-sort">Sort By</label>
              <select id="filter-sort" class="form-control" formControlName="sort" (change)="applyFilters()">
                <option value="">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Highest Rated</option>
              </select>
            </div>
          </div>

          <div class="filter-actions">
            @if (dateWarning) {
              <span class="field-error">{{ dateWarning }}</span>
            }
            <div class="btn-group">
              <button type="button" class="btn btn-outline" (click)="clearFilters()">Clear</button>
              <button type="submit" class="btn btn-primary">Apply Filters</button>
            </div>
          </div>
        </form>

        @if (loading) {
          <app-loading-spinner message="Searching StayScape properties..." />
        } @else if (errorMessage) {
          <div class="alert alert-error">{{ errorMessage }}</div>
        } @else if (hotels.length === 0) {
          <div class="empty-state card">
            <h3>No hotels matched your search</h3>
            <p>Try clearing your keyword or selecting another destination like Mumbai, Goa, Pune, Jaipur, or Manali.</p>
            <button type="button" class="btn btn-primary" (click)="clearFilters()">Show All Hotels</button>
          </div>
        } @else {
          <div class="hotels-grid">
            @for (hotel of hotels; track hotel.id) {
              <app-hotel-card
                [hotel]="hotel"
                [checkIn]="filterForm.get('checkIn')?.value"
                [checkOut]="filterForm.get('checkOut')?.value"
                [showSaveButton]="true"
                [isSaved]="savedHotelIds.has(hotel.id)"
                (saveClicked)="onSaveHotel($event)"
              />
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .listing-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 14px;
      margin-bottom: 22px;
    }
    .listing-header h1 {
      font-size: 2.1rem;
      margin-bottom: 4px;
    }
    .subtitle {
      margin: 0;
      color: var(--text-muted);
    }
    .filter-bar {
      padding: 20px;
      margin-bottom: 28px;
    }
    .filter-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 14px;
    }
    .filter-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 14px;
      gap: 12px;
      flex-wrap: wrap;
    }
    .btn-group {
      display: flex;
      gap: 10px;
      margin-left: auto;
    }
    .hotels-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
    }
    .empty-state {
      padding: 48px 24px;
      text-align: center;
    }
    .empty-state p {
      color: var(--text-muted);
      max-width: 480px;
      margin: 8px auto 20px;
    }
    @media (max-width: 1024px) {
      .filter-grid { grid-template-columns: repeat(2, 1fr); }
      .hotels-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 640px) {
      .filter-grid, .hotels-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HotelsComponent implements OnInit {
  todayIso = getTodayIso();
  filterForm: FormGroup;
  hotels: HotelSummary[] = [];
  savedHotelIds = new Set<number>();
  loading = true;
  errorMessage = '';
  dateWarning = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private hotelService: HotelService,
    private favouriteService: FavouriteService,
    private notificationService: NotificationService
  ) {
    this.filterForm = this.fb.group({
      location: [''],
      query: [''],
      checkIn: [getOffsetDateIso(1)],
      checkOut: [getOffsetDateIso(3)],
      sort: ['']
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.filterForm.patchValue({
        location: params['location'] ?? '',
        query: params['query'] ?? '',
        checkIn: params['checkIn'] ?? getOffsetDateIso(1),
        checkOut: params['checkOut'] ?? getOffsetDateIso(3),
        sort: params['sort'] ?? ''
      });
      this.applyFilters();
    });

    this.loadSavedFavourites();
  }

  applyFilters(): void {
    this.dateWarning = '';
    const { location, query, checkIn, checkOut, sort } = this.filterForm.value;
    if (checkIn && checkOut && checkOut <= checkIn) {
      this.dateWarning = 'Check-out date should be after check-in date.';
    }

    this.loading = true;
    this.errorMessage = '';
    this.hotelService.searchHotels(location, query, sort).subscribe({
      next: data => {
        this.hotels = data;
        this.loading = false;
      },
      error: err => {
        this.errorMessage = extractApiErrorMessage(err, 'Failed to fetch hotels.');
        this.loading = false;
      }
    });
  }

  clearFilters(): void {
    this.filterForm.reset({
      location: '',
      query: '',
      checkIn: getOffsetDateIso(1),
      checkOut: getOffsetDateIso(3),
      sort: ''
    });
    this.applyFilters();
  }

  onSaveHotel(hotel: HotelSummary): void {
    let email = this.favouriteService.getActiveEmail();
    if (!email) {
      const entered = window.prompt('Enter your email to save this hotel to My Favourites:');
      if (!entered || !entered.includes('@')) {
        this.notificationService.show('Please provide a valid email to save favourites.', 'error');
        return;
      }
      email = entered.trim().toLowerCase();
    }

    this.favouriteService.addFavourite({
      customerEmail: email,
      hotelId: hotel.id,
      favouriteType: 'HOTEL'
    }).subscribe({
      next: () => {
        this.savedHotelIds.add(hotel.id);
        this.notificationService.show(`${hotel.name} saved to My Favourites (${email}).`, 'success');
      },
      error: err => {
        this.notificationService.show(extractApiErrorMessage(err), 'error');
      }
    });
  }

  private loadSavedFavourites(): void {
    const email = this.favouriteService.getActiveEmail();
    if (!email) {
      return;
    }
    this.favouriteService.getFavourites(email).subscribe({
      next: list => {
        this.savedHotelIds = new Set(
          list.filter(f => f.favouriteType === 'HOTEL').map(f => f.hotelId)
        );
      }
    });
  }
}
