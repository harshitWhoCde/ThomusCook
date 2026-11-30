package com.stayscape.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AvailabilityResponseDto(
        Long hotelId,
        String hotelName,
        Long roomId,
        String roomCategory,
        LocalDate checkIn,
        LocalDate checkOut,
        int numberOfNights,
        BigDecimal pricePerNight,
        int totalRooms,
        int bookedRooms,
        int availableRooms,
        boolean available,
        BigDecimal subtotalAmount,
        BigDecimal taxRate,
        BigDecimal taxAmount,
        BigDecimal estimatedTotalAmount
) {
}
