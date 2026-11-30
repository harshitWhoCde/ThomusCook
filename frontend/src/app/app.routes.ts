import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { HotelsComponent } from './pages/hotels/hotels.component';
import { HotelDetailsComponent } from './pages/hotel-details/hotel-details.component';
import { BookingComponent } from './pages/booking/booking.component';
import { BookingConfirmationComponent } from './pages/booking-confirmation/booking-confirmation.component';
import { ManageBookingComponent } from './pages/manage-booking/manage-booking.component';
import { SmartStayComponent } from './pages/smart-stay/smart-stay.component';
import { FavouritesComponent } from './pages/favourites/favourites.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'StayScape — Find Your Perfect Stay' },
  { path: 'hotels', component: HotelsComponent, title: 'Explore Hotels — StayScape' },
  { path: 'hotels/:id', component: HotelDetailsComponent, title: 'Hotel Details — StayScape' },
  { path: 'booking', component: BookingComponent, title: 'Complete Booking — StayScape' },
  { path: 'booking-confirmation', component: BookingConfirmationComponent, title: 'Booking Confirmed — StayScape' },
  { path: 'manage-booking', component: ManageBookingComponent, title: 'Manage Booking — StayScape' },
  { path: 'smart-stay', component: SmartStayComponent, title: 'Smart Stay Companion — StayScape' },
  { path: 'favourites', component: FavouritesComponent, title: 'My Favourites — StayScape' },
  { path: '**', redirectTo: '' }
];
