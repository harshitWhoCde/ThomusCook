-- ============================================================================
-- StayScape - Smart Hotel Booking Platform
-- MySQL 8.0+ Relational Database Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS stayscape_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE stayscape_db;

-- Drop tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS favourites;
DROP TABLE IF EXISTS nearby_places;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS hotel_amenities;
DROP TABLE IF EXISTS hotel_images;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS hotels;

-- ----------------------------------------------------------------------------
-- 1. HOTELS
-- ----------------------------------------------------------------------------
CREATE TABLE hotels (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    location VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    rating DECIMAL(2,1) NOT NULL DEFAULT 4.5,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_hotels PRIMARY KEY (id),
    CONSTRAINT chk_hotels_rating CHECK (rating >= 1.0 AND rating <= 5.0)
) ENGINE=InnoDB;

CREATE INDEX idx_hotels_location ON hotels (location);
CREATE INDEX idx_hotels_name ON hotels (name);

-- ----------------------------------------------------------------------------
-- 2. HOTEL IMAGES (Multiple photographs per hotel for Details gallery)
-- ----------------------------------------------------------------------------
CREATE TABLE hotel_images (
    id BIGINT NOT NULL AUTO_INCREMENT,
    hotel_id BIGINT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    caption VARCHAR(150) NULL,
    display_order INT NOT NULL DEFAULT 1,
    CONSTRAINT pk_hotel_images PRIMARY KEY (id),
    CONSTRAINT fk_hotel_images_hotel FOREIGN KEY (hotel_id)
        REFERENCES hotels (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_hotel_images_hotel ON hotel_images (hotel_id, display_order);

-- ----------------------------------------------------------------------------
-- 3. ROOMS (One or more room categories per hotel)
-- ----------------------------------------------------------------------------
CREATE TABLE rooms (
    id BIGINT NOT NULL AUTO_INCREMENT,
    hotel_id BIGINT NOT NULL,
    room_category VARCHAR(100) NOT NULL,
    price_per_night DECIMAL(10,2) NOT NULL,
    total_rooms INT NOT NULL,
    capacity INT NOT NULL,
    description TEXT NOT NULL,
    CONSTRAINT pk_rooms PRIMARY KEY (id),
    CONSTRAINT fk_rooms_hotel FOREIGN KEY (hotel_id)
        REFERENCES hotels (id) ON DELETE CASCADE,
    CONSTRAINT uk_rooms_hotel_category UNIQUE (hotel_id, room_category),
    CONSTRAINT chk_rooms_price CHECK (price_per_night > 0),
    CONSTRAINT chk_rooms_total CHECK (total_rooms > 0),
    CONSTRAINT chk_rooms_capacity CHECK (capacity > 0)
) ENGINE=InnoDB;

CREATE INDEX idx_rooms_hotel ON rooms (hotel_id);

-- ----------------------------------------------------------------------------
-- 4. HOTEL AMENITIES
-- ----------------------------------------------------------------------------
CREATE TABLE hotel_amenities (
    id BIGINT NOT NULL AUTO_INCREMENT,
    hotel_id BIGINT NOT NULL,
    amenity_name VARCHAR(100) NOT NULL,
    CONSTRAINT pk_hotel_amenities PRIMARY KEY (id),
    CONSTRAINT fk_amenities_hotel FOREIGN KEY (hotel_id)
        REFERENCES hotels (id) ON DELETE CASCADE,
    CONSTRAINT uk_hotel_amenity UNIQUE (hotel_id, amenity_name)
) ENGINE=InnoDB;

CREATE INDEX idx_amenities_hotel ON hotel_amenities (hotel_id);

-- ----------------------------------------------------------------------------
-- 5. BOOKINGS
-- ----------------------------------------------------------------------------
CREATE TABLE bookings (
    id BIGINT NOT NULL AUTO_INCREMENT,
    booking_reference VARCHAR(30) NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    hotel_id BIGINT NOT NULL,
    room_id BIGINT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    number_of_rooms INT NOT NULL DEFAULT 1,
    number_of_nights INT NOT NULL,
    price_per_night_snapshot DECIMAL(10,2) NOT NULL,
    subtotal_amount DECIMAL(12,2) NOT NULL,
    tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(12,2) NOT NULL,
    booking_status VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_bookings PRIMARY KEY (id),
    CONSTRAINT uk_bookings_reference UNIQUE (booking_reference),
    CONSTRAINT fk_bookings_hotel FOREIGN KEY (hotel_id)
        REFERENCES hotels (id),
    CONSTRAINT fk_bookings_room FOREIGN KEY (room_id)
        REFERENCES rooms (id),
    CONSTRAINT chk_bookings_dates CHECK (check_out > check_in),
    CONSTRAINT chk_bookings_rooms CHECK (number_of_rooms > 0),
    CONSTRAINT chk_bookings_nights CHECK (number_of_nights > 0),
    CONSTRAINT chk_bookings_status CHECK (booking_status IN ('CONFIRMED', 'CANCELLED'))
) ENGINE=InnoDB;

CREATE INDEX idx_bookings_ref_email ON bookings (booking_reference, customer_email);
CREATE INDEX idx_bookings_overlap ON bookings (room_id, booking_status, check_in, check_out);
CREATE INDEX idx_bookings_email ON bookings (customer_email);

-- ----------------------------------------------------------------------------
-- 6. NEARBY PLACES (Smart Stay Companion curated destination guide)
-- ----------------------------------------------------------------------------
CREATE TABLE nearby_places (
    id BIGINT NOT NULL AUTO_INCREMENT,
    hotel_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    approximate_distance_km DECIMAL(5,2) NOT NULL,
    estimated_travel_time VARCHAR(50) NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    address VARCHAR(255) NOT NULL,
    CONSTRAINT pk_nearby_places PRIMARY KEY (id),
    CONSTRAINT fk_nearby_places_hotel FOREIGN KEY (hotel_id)
        REFERENCES hotels (id) ON DELETE CASCADE,
    CONSTRAINT chk_nearby_category CHECK (category IN ('ATTRACTIONS', 'RESTAURANTS', 'SHOPPING', 'TRANSPORT', 'ESSENTIALS')),
    CONSTRAINT chk_nearby_distance CHECK (approximate_distance_km >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_nearby_hotel_category ON nearby_places (hotel_id, category);

-- ----------------------------------------------------------------------------
-- 7. FAVOURITES (Saved hotels and nearby places per customer email)
-- ----------------------------------------------------------------------------
CREATE TABLE favourites (
    id BIGINT NOT NULL AUTO_INCREMENT,
    hotel_id BIGINT NOT NULL,
    nearby_place_id BIGINT NULL,
    favourite_type VARCHAR(20) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_favourites PRIMARY KEY (id),
    CONSTRAINT fk_favourites_hotel FOREIGN KEY (hotel_id)
        REFERENCES hotels (id) ON DELETE CASCADE,
    CONSTRAINT fk_favourites_nearby FOREIGN KEY (nearby_place_id)
        REFERENCES nearby_places (id) ON DELETE CASCADE,
    CONSTRAINT chk_favourites_type CHECK (favourite_type IN ('HOTEL', 'NEARBY_PLACE'))
) ENGINE=InnoDB;

CREATE INDEX idx_favourites_email ON favourites (customer_email);
CREATE INDEX idx_favourites_lookup ON favourites (customer_email, favourite_type, hotel_id, nearby_place_id);
