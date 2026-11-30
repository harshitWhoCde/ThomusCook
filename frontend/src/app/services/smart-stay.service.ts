import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ItinerarySlot, NearbyPlace, PlaceCategory } from '../models/smart-stay.model';

@Injectable({
  providedIn: 'root'
})
export class SmartStayService {
  private readonly baseUrl = `${environment.apiBaseUrl}/hotels`;

  constructor(private http: HttpClient) {}

  getNearbyPlaces(hotelId: number, category?: PlaceCategory | 'ALL'): Observable<NearbyPlace[]> {
    let params = new HttpParams();
    if (category && category !== 'ALL') {
      params = params.set('category', category);
    }
    return this.http.get<NearbyPlace[]>(`${this.baseUrl}/${hotelId}/nearby-places`, { params });
  }

  /**
   * Builds a deterministic, rule-based 1-day suggested itinerary from curated nearby places
   * already loaded from MySQL (no external AI or paid API dependency).
   */
  buildRuleBasedItinerary(places: NearbyPlace[]): ItinerarySlot[] {
    const attractions = places.filter(p => p.category === 'ATTRACTIONS');
    const restaurants = places.filter(p => p.category === 'RESTAURANTS');
    const shopping = places.filter(p => p.category === 'SHOPPING');

    const slots: ItinerarySlot[] = [];

    if (attractions.length > 0) {
      slots.push({
        timeOfDay: 'Morning',
        title: 'Explore Local Heritage & Scenery',
        place: attractions[0],
        note: `Start fresh around 9:00 AM — approximately ${attractions[0].approximateDistanceKm} km (${attractions[0].estimatedTravelTime}) from your hotel.`
      });
    }

    const lunchSpot = restaurants[0] ?? places[1] ?? places[0];
    if (lunchSpot) {
      slots.push({
        timeOfDay: 'Afternoon',
        title: 'Authentic Local Flavors & Lunch',
        place: lunchSpot,
        note: `Break for lunch around 1:00 PM at this curated local favorite (${lunchSpot.estimatedTravelTime}).`
      });
    }

    const eveningSpot = attractions[1] ?? shopping[0] ?? places[places.length - 1];
    if (eveningSpot && (!slots.some(s => s.place.id === eveningSpot.id))) {
      slots.push({
        timeOfDay: 'Evening',
        title: shopping.some(s => s.id === eveningSpot.id)
          ? 'Evening Stroll & Local Markets'
          : 'Golden Hour Sightseeing',
        place: eveningSpot,
        note: `Unwind around 5:30 PM — roughly ${eveningSpot.approximateDistanceKm} km away (${eveningSpot.estimatedTravelTime}).`
      });
    }

    return slots;
  }
}
