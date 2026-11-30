export type PlaceCategory =
  | 'ATTRACTIONS'
  | 'RESTAURANTS'
  | 'SHOPPING'
  | 'TRANSPORT'
  | 'ESSENTIALS';

export type FavouriteType = 'HOTEL' | 'NEARBY_PLACE';

export interface NearbyPlace {
  id: number;
  hotelId: number;
  name: string;
  category: PlaceCategory;
  description: string;
  approximateDistanceKm: number;
  estimatedTravelTime: string;
  imageUrl: string;
  address: string;
}

export interface FavouriteRequest {
  customerEmail: string;
  hotelId: number;
  nearbyPlaceId?: number | null;
  favouriteType: FavouriteType;
}

export interface FavouriteResponse {
  id: number;
  customerEmail: string;
  favouriteType: FavouriteType;
  hotelId: number;
  hotelName: string;
  hotelLocation: string;
  hotelImageUrl: string;
  startingPricePerNight: number;
  nearbyPlaceId: number | null;
  nearbyPlaceName: string | null;
  nearbyPlaceCategory: PlaceCategory | null;
  nearbyPlaceImageUrl: string | null;
  approximateDistanceKm: number | null;
  estimatedTravelTime: string | null;
  nearbyPlaceAddress: string | null;
  createdAt: string;
}

export interface ItinerarySlot {
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
  title: string;
  place: NearbyPlace;
  note: string;
}
