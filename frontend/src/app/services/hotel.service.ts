import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AvailabilityResponse, HotelDetail, HotelSummary } from '../models/hotel.model';

@Injectable({
  providedIn: 'root'
})
export class HotelService {
  private readonly baseUrl = `${environment.apiBaseUrl}/hotels`;

  constructor(private http: HttpClient) {}

  getAllHotels(sort?: string): Observable<HotelSummary[]> {
    let params = new HttpParams();
    if (sort) {
      params = params.set('sort', sort);
    }
    return this.http.get<HotelSummary[]>(this.baseUrl, { params });
  }

  searchHotels(location?: string, query?: string, sort?: string): Observable<HotelSummary[]> {
    let params = new HttpParams();
    if (location && location.trim()) {
      params = params.set('location', location.trim());
    }
    if (query && query.trim()) {
      params = params.set('query', query.trim());
    }
    if (sort && sort.trim()) {
      params = params.set('sort', sort.trim());
    }
    return this.http.get<HotelSummary[]>(`${this.baseUrl}/search`, { params });
  }

  getHotelById(id: number): Observable<HotelDetail> {
    return this.http.get<HotelDetail>(`${this.baseUrl}/${id}`);
  }

  checkAvailability(
    hotelId: number,
    checkIn: string,
    checkOut: string,
    roomId?: number
  ): Observable<AvailabilityResponse> {
    let params = new HttpParams()
      .set('checkIn', checkIn)
      .set('checkOut', checkOut);
    if (roomId != null) {
      params = params.set('roomId', String(roomId));
    }
    return this.http.get<AvailabilityResponse>(`${this.baseUrl}/${hotelId}/availability`, { params });
  }
}
