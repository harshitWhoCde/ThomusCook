# StayScape — REST API Documentation

Base URL: `http://localhost:8080/api`  
Content-Type: `application/json`

All validation, domain, and unexpected errors return a standardized `ApiErrorResponse`:

```json
{
  "timestamp": "2026-11-30T15:30:00.123",
  "status": 400,
  "error": "Bad Request",
  "message": "Check-out date must be after check-in date.",
  "path": "/api/bookings",
  "fieldErrors": null
}
```

---

## 1. Hotel APIs

### 1.1 List All Hotels
- **Endpoint**: `GET /api/hotels`
- **Query Parameters**:
  - `sort` (optional): `price_asc`, `price_desc`, `rating_desc`
- **Response (`200 OK`)**:
```json
[
  {
    "id": 1,
    "name": "The Harbour Crest Colaba",
    "location": "Mumbai",
    "address": "14 Apollo Bunder Road, Colaba, Mumbai, Maharashtra 400001",
    "shortDescription": "Overlooking the Arabian Sea near the Gateway of India...",
    "imageUrl": "/images/hotels/mumbai.svg",
    "rating": 4.8,
    "startingPricePerNight": 8500.00,
    "roomCategory": "Deluxe Sea View Suite",
    "capacity": 3,
    "totalRooms": 5,
    "amenities": ["High-Speed Wi-Fi", "Rooftop Pool", "Sea View Dining"]
  }
]
```

### 1.2 Search Hotels
- **Endpoint**: `GET /api/hotels/search`
- **Query Parameters**:
  - `location` (optional): e.g. `Mumbai`, `Goa`, `Pune`, `Jaipur`, `Manali`
  - `query` (optional): keyword matched against name, location, or description
  - `sort` (optional): `price_asc`, `price_desc`, `rating_desc`
- **Response (`200 OK`)**: Array of `HotelSummaryDto`.

### 1.3 Get Hotel Details
- **Endpoint**: `GET /api/hotels/{id}`
- **Response (`200 OK`)**:
```json
{
  "id": 1,
  "name": "The Harbour Crest Colaba",
  "location": "Mumbai",
  "address": "14 Apollo Bunder Road, Colaba, Mumbai, Maharashtra 400001",
  "description": "Full hotel description...",
  "imageUrl": "/images/hotels/mumbai.svg",
  "rating": 4.8,
  "images": [
    { "id": 1, "imageUrl": "/images/hotels/mumbai.svg", "caption": "Harbour Crest Seafront Facade", "displayOrder": 1 }
  ],
  "rooms": [
    { "id": 1, "roomCategory": "Deluxe Sea View Suite", "pricePerNight": 8500.00, "totalRooms": 5, "capacity": 3, "description": "..." }
  ],
  "amenities": ["High-Speed Wi-Fi", "Rooftop Pool"]
}
```
- **Error (`404 Not Found`)**: When hotel ID does not exist.

### 1.4 Check Room Availability & Price Preview
- **Endpoint**: `GET /api/hotels/{id}/availability`
- **Query Parameters**:
  - `checkIn` (required, `YYYY-MM-DD`)
  - `checkOut` (required, `YYYY-MM-DD`)
  - `roomId` (optional; defaults to primary room of the hotel)
- **Response (`200 OK`)**:
```json
{
  "hotelId": 1,
  "hotelName": "The Harbour Crest Colaba",
  "roomId": 1,
  "roomCategory": "Deluxe Sea View Suite",
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-13",
  "numberOfNights": 3,
  "pricePerNight": 8500.00,
  "totalRooms": 5,
  "bookedRooms": 1,
  "availableRooms": 4,
  "available": true,
  "subtotalAmount": 25500.00,
  "taxRate": 0.00,
  "taxAmount": 0.00,
  "estimatedTotalAmount": 25500.00
}
```
- **Error Responses**:
  - `400 Bad Request`: Past check-in, check-out <= check-in, malformed date, or room does not belong to hotel.
  - `404 Not Found`: Hotel or room not found.

---

## 2. Booking APIs

### 2.1 Create Booking
- **Endpoint**: `POST /api/bookings`
- **Request Body**:
```json
{
  "customerName": "Aarav Sharma",
  "customerEmail": "aarav@example.com",
  "hotelId": 1,
  "roomId": 1,
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-13",
  "numberOfRooms": 1
}
```
- **Response (`201 Created`)**:
```json
{
  "id": 12,
  "bookingReference": "STAY-2026-K9M4P2",
  "customerName": "Aarav Sharma",
  "customerEmail": "aarav@example.com",
  "hotelId": 1,
  "hotelName": "The Harbour Crest Colaba",
  "hotelLocation": "Mumbai",
  "hotelAddress": "14 Apollo Bunder Road, Colaba, Mumbai, Maharashtra 400001",
  "hotelImageUrl": "/images/hotels/mumbai.svg",
  "roomId": 1,
  "roomCategory": "Deluxe Sea View Suite",
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-13",
  "numberOfRooms": 1,
  "numberOfNights": 3,
  "pricePerNight": 8500.00,
  "subtotalAmount": 25500.00,
  "taxRate": 0.00,
  "taxAmount": 0.00,
  "totalAmount": 25500.00,
  "bookingStatus": "CONFIRMED",
  "createdAt": "2026-11-30T15:32:10.451",
  "hotelAmenities": ["High-Speed Wi-Fi", "Rooftop Pool"]
}
```
- **Error Responses**:
  - `400 Bad Request`: Bean validation failure (`@NotBlank`, `@Email`, `@Positive`), past check-in, or invalid date range.
  - `404 Not Found`: Hotel or room ID not found.
  - `409 Conflict`: Insufficient room capacity for the requested dates (`RoomUnavailableException`).

### 2.2 Retrieve Booking (Reference + Email Required)
- **Endpoint**: `GET /api/bookings/{reference}?email=aarav@example.com`
- **Response (`200 OK`)**: `BookingResponseDto`.
- **Error Responses**:
  - `400 Bad Request`: Missing or malformed `email` parameter.
  - `403 Forbidden`: `email` does not match the booking's customer email (`InvalidEmailException`).
  - `404 Not Found`: Booking reference not found.

### 2.3 Cancel Booking
- **Endpoint**: `PATCH /api/bookings/{reference}/cancel`
- **Optional Verification**: `?email=aarav@example.com` or JSON body `{"email": "aarav@example.com"}`
- **Response (`200 OK`)**: Updated `BookingResponseDto` with `"bookingStatus": "CANCELLED"`.
- **Error Responses**:
  - `403 Forbidden`: Supplied email does not match booking email.
  - `404 Not Found`: Booking reference not found.
  - `409 Conflict`: Booking is already cancelled (`BookingAlreadyCancelledException`).

---

## 3. Smart Stay Companion — Nearby Places APIs

### 3.1 Get Curated Nearby Places
- **Endpoint**: `GET /api/hotels/{hotelId}/nearby-places`
- **Query Parameters**:
  - `category` (optional): `ATTRACTIONS`, `RESTAURANTS`, `SHOPPING`, `TRANSPORT`, `ESSENTIALS`
- **Response (`200 OK`)**:
```json
[
  {
    "id": 1,
    "hotelId": 1,
    "name": "Gateway of India",
    "category": "ATTRACTIONS",
    "description": "Iconic waterfront basalt arch monument overlooking Mumbai Harbour...",
    "approximateDistanceKm": 0.40,
    "estimatedTravelTime": "~5 min walk",
    "imageUrl": "/images/places/attraction.svg",
    "address": "Apollo Bandar, Colaba, Mumbai 400001"
  }
]
```
- **Error (`404 Not Found`)**: Hotel ID does not exist.

---

## 4. Favourites APIs

### 4.1 Get Saved Favourites by Email
- **Endpoint**: `GET /api/favourites?email=aarav@example.com`
- **Response (`200 OK`)**: Array of `FavouriteResponseDto`.

### 4.2 Save Favourite (Hotel or Nearby Place)
- **Endpoint**: `POST /api/favourites`
- **Request Body**:
```json
{
  "customerEmail": "aarav@example.com",
  "hotelId": 1,
  "nearbyPlaceId": 3,
  "favouriteType": "NEARBY_PLACE"
}
```
*(For saving a hotel, set `"favouriteType": "HOTEL"` and omit or set `"nearbyPlaceId": null`.)*
- **Response (`201 Created`)**: `FavouriteResponseDto`.

### 4.3 Remove Favourite
- **Endpoint**: `DELETE /api/favourites/{id}` (optional `?email=aarav@example.com` ownership check)
- **Response (`204 No Content`)**: Empty body.
- **Error Responses**:
  - `403 Forbidden`: Supplied email does not match owner.
  - `404 Not Found`: Favourite ID not found.
