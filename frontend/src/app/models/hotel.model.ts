export interface HotelImage {
  id: number;
  imageUrl: string;
  caption: string;
  displayOrder: number;
}

export interface Room {
  id: number;
  roomCategory: string;
  pricePerNight: number;
  totalRooms: number;
  capacity: number;
  description: string;
}

export interface HotelSummary {
  id: number;
  name: string;
  location: string;
  address: string;
  shortDescription: string;
  imageUrl: string;
  rating: number;
  startingPricePerNight: number;
  roomCategory: string;
  capacity: number;
  totalRooms: number;
  amenities: string[];
}

export interface HotelDetail {
  id: number;
  name: string;
  location: string;
  address: string;
  description: string;
  imageUrl: string;
  rating: number;
  images: HotelImage[];
  rooms: Room[];
  amenities: string[];
}

export interface AvailabilityResponse {
  hotelId: number;
  hotelName: string;
  roomId: number;
  roomCategory: string;
  checkIn: string;
  checkOut: string;
  numberOfNights: number;
  pricePerNight: number;
  totalRooms: number;
  bookedRooms: number;
  availableRooms: number;
  available: boolean;
  subtotalAmount: number;
  taxRate: number;
  taxAmount: number;
  estimatedTotalAmount: number;
}
