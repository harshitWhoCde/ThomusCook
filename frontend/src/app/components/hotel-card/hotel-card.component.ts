import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HotelSummary } from '../../models/hotel.model';

@Component({
  selector: 'app-hotel-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="hotel-card card">
      <div class="hotel-image-wrap">
        <img [src]="hotel.imageUrl" [alt]="hotel.name" class="hotel-image" loading="lazy" />
        <span class="location-pill">{{ hotel.location }}</span>
        <span class="rating-pill">★ {{ hotel.rating | number:'1.1-1' }}</span>
      </div>

      <div class="hotel-body">
        <div class="hotel-header">
          <h3 class="hotel-name">{{ hotel.name }}</h3>
          <p class="hotel-room-type">{{ hotel.roomCategory }} • Up to {{ hotel.capacity }} guests</p>
        </div>

        <p class="hotel-desc">{{ hotel.shortDescription }}</p>

        <div class="amenities-list">
          @for (amenity of hotel.amenities.slice(0, 4); track amenity) {
            <span class="amenity-chip">{{ amenity }}</span>
          }
        </div>

        <div class="hotel-footer">
          <div class="price-block">
            <span class="price-label">From</span>
            <span class="price-value price-num">₹{{ hotel.startingPricePerNight | number:'1.0-0' }}</span>
            <span class="price-unit">/ night</span>
          </div>

          <div class="card-actions">
            @if (showSaveButton) {
              <button
                type="button"
                class="btn btn-outline btn-sm"
                (click)="saveClicked.emit(hotel)"
                [title]="isSaved ? 'Saved in Favourites' : 'Save Hotel to Favourites'"
              >
                {{ isSaved ? '♥ Saved' : '♡ Save' }}
              </button>
            }
            <a
              [routerLink]="['/hotels', hotel.id]"
              [queryParams]="dateParams"
              class="btn btn-primary btn-sm"
            >
              View Details
            </a>
          </div>
        </div>
      </div>
    </article>
  `,
  styles: [`
    .hotel-card {
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .hotel-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
    }
    .hotel-image-wrap {
      position: relative;
      height: 210px;
      overflow: hidden;
      background: var(--bg-muted);
    }
    .hotel-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .location-pill {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(15, 41, 66, 0.86);
      color: #ffffff;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
    }
    .rating-pill {
      position: absolute;
      top: 12px;
      right: 12px;
      background: rgba(255, 255, 255, 0.95);
      color: var(--primary);
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .hotel-body {
      padding: 18px 20px 20px;
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 12px;
    }
    .hotel-name {
      font-size: 1.22rem;
      margin-bottom: 3px;
    }
    .hotel-room-type {
      margin: 0;
      font-size: 0.82rem;
      color: var(--teal);
      font-weight: 600;
    }
    .hotel-desc {
      margin: 0;
      font-size: 0.9rem;
      color: var(--text-muted);
      flex: 1;
    }
    .amenities-list {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .amenity-chip {
      font-size: 0.76rem;
      background: var(--bg-muted);
      color: var(--primary);
      padding: 4px 9px;
      border-radius: 6px;
      font-weight: 500;
    }
    .hotel-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .price-block {
      display: flex;
      align-items: baseline;
      gap: 4px;
      flex-wrap: wrap;
    }
    .price-label {
      font-size: 0.76rem;
      color: var(--text-muted);
    }
    .price-value {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--primary);
    }
    .price-unit {
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .card-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .btn-sm {
      padding: 8px 13px;
      font-size: 0.85rem;
    }
  `]
})
export class HotelCardComponent {
  @Input({ required: true }) hotel!: HotelSummary;
  @Input() checkIn?: string;
  @Input() checkOut?: string;
  @Input() showSaveButton = false;
  @Input() isSaved = false;
  @Output() saveClicked = new EventEmitter<HotelSummary>();

  get dateParams(): Record<string, string> {
    const params: Record<string, string> = {};
    if (this.checkIn) {
      params['checkIn'] = this.checkIn;
    }
    if (this.checkOut) {
      params['checkOut'] = this.checkOut;
    }
    return params;
  }
}
