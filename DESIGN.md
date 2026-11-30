# StayScape — Architecture & System Design Document (`DESIGN.md`)

This document explains the architectural, database, concurrency, API, and UI decisions behind **StayScape – Smart Hotel Booking Platform**.

---

## 1. System Architecture (Three-Tier Design)

StayScape follows a clean, decoupled **three-tier client-server architecture**:

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Presentation Tier                            │
│  Angular 18 (Standalone Components, Reactive Forms, RxJS, Services)  │
│                       http://localhost:4200                          │
└─────────────────────────────────┬────────────────────────────────────┘
                                  │ HTTP / JSON (REST APIs + CORS)
┌─────────────────────────────────▼────────────────────────────────────┐
│                         Application Tier                             │
│  Spring Boot 3.3 (Java 17)                                           │
│   ├─ Controllers (com.stayscape.controller)  -> HTTP & Validation    │
│   ├─ Services    (com.stayscape.service)     -> Business Rules & Tx  │
│   ├─ Mappers     (com.stayscape.mapper)      -> Entity <-> DTO       │
│   └─ Exception   (com.stayscape.exception)   -> @RestControllerAdvice│
└─────────────────────────────────┬────────────────────────────────────┘
                                  │ Spring Data JPA / Hibernate
┌─────────────────────────────────▼────────────────────────────────────┐
│                            Data Tier                                 │
│  MySQL 8.0+ (stayscape_db)                                           │
│  Normalized Relational Schema + Foreign Keys + Indexes + Row Locks   │
└──────────────────────────────────────────────────────────────────────┘
```

### Why Three-Tier?
- **Separation of Concerns**: Angular focuses purely on responsive presentation and client-side form UX; Spring Boot controllers handle HTTP translation and Bean Validation; services encapsulate transactional business rules; JPA repositories handle persistence.
- **Security & Authority**: The frontend never decides final room availability or booking price. Every authoritative calculation happens in the backend service layer.

---

## 2. Database Design (MySQL)

The schema in `database/schema.sql` uses **7 normalized InnoDB tables** (3NF):

| Table | Purpose | Key Constraints & Indexes |
|---|---|---|
| `hotels` | Core hotel metadata (name, location, address, description, cover image, rating) | PK `id`, `idx_hotels_location`, `idx_hotels_name`, `CHECK (rating BETWEEN 1.0 AND 5.0)` |
| `hotel_images` | Multiple gallery photos per hotel | FK `hotel_id -> hotels(id) ON DELETE CASCADE`, `idx_hotel_images_hotel` |
| `rooms` | Bookable room categories, nightly rate (`DECIMAL(10,2)`), inventory count (`total_rooms`), capacity | FK `hotel_id`, `UNIQUE (hotel_id, room_category)`, positive `CHECK` constraints |
| `hotel_amenities` | Normalized amenities per hotel | FK `hotel_id`, `UNIQUE (hotel_id, amenity_name)` |
| `bookings` | Persistent booking ledger with price snapshot, subtotal, tax, total, and status | `UNIQUE (booking_reference)`, FKs `hotel_id`, `room_id`, composite `idx_bookings_overlap (room_id, booking_status, check_in, check_out)`, `idx_bookings_ref_email` |
| `nearby_places` | Curated Smart Stay Companion destinations | FK `hotel_id`, `idx_nearby_hotel_category`, `CHECK` on category & distance |
| `favourites` | Saved hotels & nearby places keyed by `customer_email` | FKs `hotel_id`, nullable `nearby_place_id`, `idx_favourites_email`, `idx_favourites_lookup` |

### Key Data Type Decisions
- **`BigDecimal` / `DECIMAL(10,2)` & `DECIMAL(12,2)`**: Used for all monetary values (`price_per_night`, `price_per_night_snapshot`, `subtotal_amount`, `tax_amount`, `total_amount`) to prevent IEEE-754 binary floating-point rounding errors common with `double`/`float`.
- **`price_per_night_snapshot` on `bookings`**: Captures the nightly price at the time of booking so future hotel price updates do not retroactively alter historical invoices.
- **`LocalDate` / `DATE`**: Used for `check_in` and `check_out` since hotel stays are date-bounded rather than timestamp-bounded (eliminating timezone drift).
- **`Enum` (`BookingStatus`, `PlaceCategory`, `FavouriteType`)**: Persisted as `VARCHAR` (`@Enumerated(EnumType.STRING)`) for readability and safety against enum ordinal reordering.

---

## 3. REST API Design

- **DTO Pattern**: Controllers accept and return immutable Java `record` / POJO DTOs (`HotelSummaryDto`, `HotelDetailDto`, `AvailabilityResponseDto`, `BookingResponseDto`, `NearbyPlaceDto`, `FavouriteResponseDto`). JPA entities are never serialized directly, avoiding lazy-loading `LazyInitializationException`, infinite recursion, and accidental field leakage.
- **Centralized Exception Handling**: `GlobalExceptionHandler` (`@RestControllerAdvice`) translates domain exceptions (`ResourceNotFoundException` -> `404`, `InvalidBookingDatesException` -> `400`, `InvalidEmailException` -> `403`, `RoomUnavailableException` & `BookingAlreadyCancelledException` -> `409`) and Jakarta Bean Validation failures into a uniform `ApiErrorResponse` JSON payload without exposing stack traces.
- **Booking Retrieval Security**: `GET /api/bookings/{reference}?email=...` requires **both** the generated reference and the customer's email address, returning `403 Forbidden` if the email does not match.

---

## 4. Core Booking Business Logic

All date validation, night calculation, and monetary math live in a single shared component (`BookingCalculationHelper`) so availability previews (`HotelService`) and actual bookings (`BookingService`) never diverge:

1. **Date Validation**:
   - `checkIn` and `checkOut` must be non-null.
   - `checkIn >= LocalDate.now(clock)` (rejects past check-ins).
   - `checkOut > checkIn` (rejects same-day or inverted ranges).
2. **Nights & Pricing Formula**:
   - `numberOfNights = ChronoUnit.DAYS.between(checkIn, checkOut)`
   - `subtotal = pricePerNight * numberOfNights * numberOfRooms` (`BigDecimal`, scale 2, `RoundingMode.HALF_UP`)
   - `taxAmount = subtotal * stayscape.booking.tax-rate` (defaults to `0.00`, configurable via `STAYSCAPE_TAX_RATE`)
   - `totalAmount = subtotal + taxAmount`
3. **Date Overlap Rule**:
   - Two half-open stay intervals `[existingCheckIn, existingCheckOut)` and `[requestedCheckIn, requestedCheckOut)` overlap **if and only if**:
     `existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn`
   - Notice strict inequality (`<` and `>`): if Guest A checks out on `2026-12-10` and Guest B checks in on `2026-12-10`, they do **not** overlap—allowing same-day turnover!
4. **Capacity & Cancellation**:
   - `bookedRooms = SUM(b.numberOfRooms)` where `b.room.id = :roomId` AND `b.bookingStatus = 'CONFIRMED'` AND dates overlap.
   - `availableRooms = totalRooms - bookedRooms`.
   - Cancelling sets `bookingStatus = CANCELLED` while keeping the original row for auditability. Because the overlap query filters exclusively on `BookingStatus.CONFIRMED`, cancelled bookings immediately release room capacity. Duplicate cancellations throw `BookingAlreadyCancelledException` (`409 Conflict`).

---

## 5. Why This Stack & Key Design Decisions

- **Spring Boot 3 + Spring Data JPA**: Rapid, strongly typed REST development, declarative `@Transactional` boundaries, built-in Jakarta Bean Validation, and JPQL query expressiveness.
- **Angular 18 Standalone Components + Reactive Forms**: Clean modular structure without `NgModule` boilerplate, strong TypeScript typing matching backend DTOs, and synchronous client-side form validation paired with backend validation.
- **Local SVG Hospitality Assets**: Curated SVG illustrations in `frontend/public/images/` load reliably offline without external CDN failures or broken image links during demos/interviews.
- **Configurable Tax Rate (`BookingProperties`)**: Externalized `stayscape.booking.tax-rate` satisfies the base formula `numberOfNights * pricePerNight * numberOfRooms` by default while allowing instant tax activation via environment variable.

---

## 6. Handling Simultaneous Bookings (Race Conditions & Pessimistic Locking)

### The Race Condition Problem
Suppose Room #5 has `totalRooms = 1` and `0` existing bookings. Two users (Alice and Bob) click **Confirm & Book** at the exact same millisecond:
1. Without locking, Transaction A reads `bookedRooms = 0` (`available = 1`).
2. Transaction B concurrently reads `bookedRooms = 0` (`available = 1`).
3. Both pass the `availableRooms >= 1` check and both `INSERT` a `CONFIRMED` booking -> **2 rooms booked for a capacity of 1 (Overbooking)**.

### How StayScape Prevents Overbooking
`BookingService.createBooking()` is annotated with `@Transactional` and acquires a **pessimistic database write lock** before checking availability:

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("SELECT r FROM Room r JOIN FETCH r.hotel WHERE r.id = :roomId")
Optional<Room> findByIdForUpdate(@Param("roomId") Long roomId);
```

In MySQL (InnoDB), this executes `SELECT ... FROM rooms WHERE id = ? FOR UPDATE`.
1. Transaction A acquires the exclusive row lock on `rooms.id = 5`.
2. When Transaction B reaches `findByIdForUpdate(5)`, MySQL **blocks** Transaction B until Transaction A commits or rolls back.
3. Transaction A sees `0` overlapping bookings, inserts Alice's `CONFIRMED` booking, and commits (releasing the row lock).
4. Transaction B wakes up, queries `sumOverlappingBookedRooms(...)`, now sees `1` `CONFIRMED` booking (`availableRooms = 0`), and throws `RoomUnavailableException` (`409 Conflict`).
5. Verified by `BookingFlowIntegrationTest.simultaneousBookingsPreventOverbookingTest()` using 4 concurrent threads competing for the last remaining room.

---

## 7. Surprise Feature: Smart Stay Companion

- **Purpose**: Most booking portals stop engaging guests at the confirmation screen. **Smart Stay Companion – Explore Beyond Your Hotel** turns a confirmed reservation into an actionable destination hub.
- **Database Design**: `nearby_places` links curated attractions, restaurants, shopping spots, transport hubs, and medical/ATM essentials to each `hotel_id` with `approximate_distance_km` and `estimated_travel_time`. `favourites` persists saved hotels and places per `customer_email`.
- **APIs**: `GET /api/hotels/{hotelId}/nearby-places?category=...` and `/api/favourites` (`GET`, `POST`, `DELETE`).
- **Frontend**: Displays booking context (hotel, destination, dates, days remaining until arrival), hotel amenities, category filters (`All`, `Attractions`, `Restaurants`, `Shopping`, `Transport`, `Essentials`), one-click favourite toggling, and a **deterministic rule-based 1-day sample itinerary** (`SmartStayService.buildRuleBasedItinerary`) built solely from seeded places—explicitly avoiding paid APIs or fabricated AI claims.
- **Modularity**: `SmartStayService` sits behind a clean service interface; replacing seeded `NearbyPlaceRepository` reads with a future Google Places / TripAdvisor adapter requires changing only the service implementation without touching Angular components or booking logic.

---

## 8. Known Limitations & Future Improvements

1. **Authentication & Accounts**: Intentionally omitted per assignment scope; securing bookings and favourites uses `bookingReference + customerEmail`. Adding Spring Security + JWT/OAuth2 would support multi-device user profiles.
2. **Multi-Room Categories & Dynamic Rates**: The schema (`1:N` `hotels -> rooms`) already supports multiple room tiers per hotel, while the UI and seed data focus on one signature room category per property. Future work could add seasonal rate calendars and multi-room selection.
3. **Database Migrations**: SQL scripts (`database/schema.sql`, `database/seed.sql`) manage schema and seed setup; integrating Flyway or Liquibase would automate versioned production migrations.
4. **Live Maps & Payment Gateway**: Integrating a real Maps SDK for live routing and a sandbox payment gateway (Razorpay/Stripe) with idempotency keys would prepare the platform for production.
5. **Frontend Automated Tests**: Backend JUnit 5 + Mockito + MockMvc tests are comprehensive; adding Jasmine/Karma unit tests and Playwright E2E tests would further harden the frontend.
