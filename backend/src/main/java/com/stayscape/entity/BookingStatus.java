package com.stayscape.entity;

/**
 * Lifecycle status of a hotel room booking.
 * Only CONFIRMED bookings consume room inventory.
 */
public enum BookingStatus {
    CONFIRMED,
    CANCELLED
}
