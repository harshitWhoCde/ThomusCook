import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { FavouriteRequest, FavouriteResponse } from '../models/smart-stay.model';

const FAV_EMAIL_KEY = 'stayscape_favourite_email';

@Injectable({
  providedIn: 'root'
})
export class FavouriteService {
  private readonly baseUrl = `${environment.apiBaseUrl}/favourites`;

  constructor(private http: HttpClient) {}

  getFavourites(email: string): Observable<FavouriteResponse[]> {
    const params = new HttpParams().set('email', email.trim().toLowerCase());
    return this.http.get<FavouriteResponse[]>(this.baseUrl, { params });
  }

  addFavourite(request: FavouriteRequest): Observable<FavouriteResponse> {
    this.setActiveEmail(request.customerEmail);
    return this.http.post<FavouriteResponse>(this.baseUrl, {
      ...request,
      customerEmail: request.customerEmail.trim().toLowerCase()
    });
  }

  removeFavourite(id: number, email?: string): Observable<void> {
    let params = new HttpParams();
    if (email && email.trim()) {
      params = params.set('email', email.trim().toLowerCase());
    }
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { params });
  }

  getActiveEmail(): string {
    try {
      return localStorage.getItem(FAV_EMAIL_KEY) ?? '';
    } catch {
      return '';
    }
  }

  setActiveEmail(email: string): void {
    try {
      if (email && email.trim()) {
        localStorage.setItem(FAV_EMAIL_KEY, email.trim().toLowerCase());
      }
    } catch {
      // Ignore storage errors
    }
  }
}
