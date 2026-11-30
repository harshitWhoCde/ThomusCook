export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingRequest {
  customerName: string;
  customerEmail: string;
  hotelId: number;
  roomId: number;
  checkIn: string;
  checkOut: string;
  numberOfRooms: number;
}

export interface BookingResponse {
  id: number;
  bookingReference: string;
  customerName: string;
  customerEmail: string;
  hotelId: number;
  hotelName: string;
  hotelLocation: string;
  hotelAddress: string;
  hotelImageUrl: string;
  roomId: number;
  roomCategory: string;
  checkIn: string;
  checkOut: string;
  numberOfRooms: number;
  numberOfNights: number;
  pricePerNight: number;
  subtotalAmount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  createdAt: string;
  hotelAmenities: string[];
}
