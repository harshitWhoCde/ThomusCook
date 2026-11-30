import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { BookingRequest, BookingResponse } from '../models/booking.model';

const LAST_BOOKING_KEY = 'stayscape_last_booking';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private readonly baseUrl = `${environment.apiBaseUrl}/bookings`;
  private latestBooking: BookingResponse | null = null;

  constructor(private http: HttpClient) {}

  createBooking(request: BookingRequest): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(this.baseUrl, request).pipe(
      tap(booking => this.setLatestBooking(booking))
    );
  }

  getBooking(reference: string, email: string): Observable<BookingResponse> {
    const params = new HttpParams().set('email', email.trim());
    return this.http.get<BookingResponse>(
      `${this.baseUrl}/${encodeURIComponent(reference.trim())}`,
      { params }
    ).pipe(
      tap(booking => this.setLatestBooking(booking))
    );
  }

  cancelBooking(reference: string, email?: string): Observable<BookingResponse> {
    let params = new HttpParams();
    if (email && email.trim()) {
      params = params.set('email', email.trim());
    }
    const body = email && email.trim() ? { email: email.trim() } : {};
    return this.http.patch<BookingResponse>(
      `${this.baseUrl}/${encodeURIComponent(reference.trim())}/cancel`,
      body,
      { params }
    ).pipe(
      tap(booking => this.setLatestBooking(booking))
    );
  }

  setLatestBooking(booking: BookingResponse): void {
    this.latestBooking = booking;
    try {
      sessionStorage.setItem(LAST_BOOKING_KEY, JSON.stringify(booking));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  getLatestBooking(): BookingResponse | null {
    if (this.latestBooking) {
      return this.latestBooking;
    }
    try {
      const raw = sessionStorage.getItem(LAST_BOOKING_KEY);
      if (raw) {
        this.latestBooking = JSON.parse(raw) as BookingResponse;
        return this.latestBooking;
      }
    } catch {
      // Ignore parse errors
    }
    return null;
  }
}
