import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FavouriteService } from '../../services/favourite.service';
import { NotificationService } from '../../services/notification.service';
import { FavouriteResponse } from '../../models/smart-stay.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { extractApiErrorMessage } from '../../core/error.utils';

@Component({
  selector: 'app-favourites',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  template: `
    <section class="page-section">
      <div class="container">
        <div class="page-head">
          <div>
            <h1>My Favourites</h1>
            <p>View and manage your saved hotels and Smart Stay Companion places by email.</p>
          </div>
        </div>

        <form [formGroup]="emailForm" (ngSubmit)="loadFavourites()" class="email-bar card">
          <div class="form-group email-input-wrap">
            <label class="form-label" for="fav-email">Customer Email</label>
            <input
              id="fav-email"
              type="email"
              class="form-control"
              formControlName="email"
              placeholder="Enter email used while saving or booking..."
            />
          </div>
          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Loading...' : 'Load Favourites' }}
          </button>
        </form>

        @if (errorMessage) {
          <div class="alert alert-error" style="margin-bottom: 20px;">{{ errorMessage }}</div>
        }

        @if (loading) {
          <app-loading-spinner message="Fetching saved favourites..." />
        } @else if (!activeEmail) {
          <div class="card empty-box">
            <h3>Enter your email to view saved places</h3>
            <p>Save hotels while browsing or bookmark landmarks in Smart Stay Companion using your email address.</p>
            <a routerLink="/hotels" class="btn btn-accent">Explore Hotels</a>
          </div>
        } @else if (favourites.length === 0) {
          <div class="card empty-box">
            <h3>No favourites saved yet for {{ activeEmail }}</h3>
            <p>Save hotels or nearby attractions to build your personalized trip shortlist.</p>
            <a routerLink="/hotels" class="btn btn-primary">Explore Hotels</a>
          </div>
        } @else {
          @if (savedHotels.length > 0) {
            <div class="fav-section">
              <h2>Saved Hotels ({{ savedHotels.length }})</h2>
              <div class="fav-grid">
                @for (fav of savedHotels; track fav.id) {
                  <article class="fav-card card">
                    <img [src]="fav.hotelImageUrl" [alt]="fav.hotelName" />
                    <div class="fav-body">
                      <span class="badge badge-neutral">{{ fav.hotelLocation }}</span>
                      <h3>{{ fav.hotelName }}</h3>
                      <p class="price-num">From ₹{{ fav.startingPricePerNight | number:'1.0-0' }} / night</p>
                      <div class="fav-actions">
                        <a [routerLink]="['/hotels', fav.hotelId]" class="btn btn-primary btn-sm">View Hotel</a>
                        <button type="button" class="btn btn-outline btn-sm" (click)="remove(fav)">Remove</button>
                      </div>
                    </div>
                  </article>
                }
              </div>
            </div>
          }

          @if (savedPlaces.length > 0) {
            <div class="fav-section">
              <h2>Saved Smart Stay Places ({{ savedPlaces.length }})</h2>
              <div class="fav-grid">
                @for (fav of savedPlaces; track fav.id) {
                  <article class="fav-card card">
                    <img [src]="fav.nearbyPlaceImageUrl || fav.hotelImageUrl" [alt]="fav.nearbyPlaceName || 'Place'" />
                    <div class="fav-body">
                      <span class="badge badge-confirmed">{{ fav.nearbyPlaceCategory }}</span>
                      <h3>{{ fav.nearbyPlaceName }}</h3>
                      <p class="muted">Near {{ fav.hotelName }} ({{ fav.hotelLocation }})</p>
                      <p class="place-dist">
                        Approx. {{ fav.approximateDistanceKm }} km • Est. {{ fav.estimatedTravelTime }}
                      </p>
                      <div class="fav-actions">
                        <a [routerLink]="['/hotels', fav.hotelId]" class="btn btn-outline btn-sm">Hotel Details</a>
                        <button type="button" class="btn btn-danger btn-sm" (click)="remove(fav)">Remove</button>
                      </div>
                    </div>
                  </article>
                }
              </div>
            </div>
          }
        }
      </div>
    </section>
  `,
  styles: [`
    .page-head { margin-bottom: 20px; }
    .page-head h1 { font-size: 2.1rem; margin-bottom: 4px; }
    .page-head p { margin: 0; color: var(--text-muted); }
    .email-bar {
      padding: 18px 20px;
      display: flex;
      gap: 14px;
      align-items: flex-end;
      flex-wrap: wrap;
      margin-bottom: 26px;
    }
    .email-input-wrap { flex: 1; min-width: 240px; }
    .fav-section { margin-bottom: 34px; }
    .fav-section h2 { font-size: 1.5rem; margin-bottom: 16px; }
    .fav-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
    }
    .fav-card {
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .fav-card img {
      width: 100%;
      height: 170px;
      object-fit: cover;
      display: block;
    }
    .fav-body {
      padding: 16px 18px 18px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    .fav-body h3 { margin: 4px 0 0; font-size: 1.15rem; }
    .muted { margin: 0; font-size: 0.86rem; color: var(--text-muted); }
    .place-dist { margin: 0; font-size: 0.85rem; font-weight: 600; color: var(--primary); }
    .fav-actions {
      margin-top: auto;
      padding-top: 10px;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn-sm { padding: 7px 12px; font-size: 0.84rem; }
    .empty-box {
      padding: 46px 24px;
      text-align: center;
    }
    .empty-box p {
      color: var(--text-muted);
      max-width: 480px;
      margin: 8px auto 18px;
    }
    @media (max-width: 960px) {
      .fav-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      .fav-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class FavouritesComponent implements OnInit {
  emailForm: FormGroup;
  activeEmail = '';
  favourites: FavouriteResponse[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private favouriteService: FavouriteService,
    private notificationService: NotificationService
  ) {
    const saved = this.favouriteService.getActiveEmail();
    this.activeEmail = saved;
    this.emailForm = this.fb.group({
      email: [saved, [Validators.required, Validators.email]]
    });
  }

  get savedHotels(): FavouriteResponse[] {
    return this.favourites.filter(f => f.favouriteType === 'HOTEL');
  }

  get savedPlaces(): FavouriteResponse[] {
    return this.favourites.filter(f => f.favouriteType === 'NEARBY_PLACE');
  }

  ngOnInit(): void {
    if (this.activeEmail) {
      this.loadFavourites();
    }
  }

  loadFavourites(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    const email = this.emailForm.value.email.trim().toLowerCase();
    this.activeEmail = email;
    this.favouriteService.setActiveEmail(email);
    this.loading = true;
    this.errorMessage = '';

    this.favouriteService.getFavourites(email).subscribe({
      next: list => {
        this.favourites = list;
        this.loading = false;
      },
      error: err => {
        this.errorMessage = extractApiErrorMessage(err, 'Failed to load favourites.');
        this.loading = false;
      }
    });
  }

  remove(fav: FavouriteResponse): void {
    this.favouriteService.removeFavourite(fav.id, this.activeEmail).subscribe({
      next: () => {
        this.favourites = this.favourites.filter(item => item.id !== fav.id);
        this.notificationService.show('Removed from My Favourites.', 'info');
      },
      error: err => {
        this.notificationService.show(extractApiErrorMessage(err), 'error');
      }
    });
  }
}
