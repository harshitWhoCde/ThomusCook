package com.stayscape.dto;

import com.stayscape.entity.BookingStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record BookingResponseDto(
        Long id,
        String bookingReference,
        String customerName,
        String customerEmail,
        Long hotelId,
        String hotelName,
        String hotelLocation,
        String hotelAddress,
        String hotelImageUrl,
        Long roomId,
        String roomCategory,
        LocalDate checkIn,
        LocalDate checkOut,
        int numberOfRooms,
        int numberOfNights,
        BigDecimal pricePerNight,
        BigDecimal subtotalAmount,
        BigDecimal taxRate,
        BigDecimal taxAmount,
        BigDecimal totalAmount,
        BookingStatus bookingStatus,
        LocalDateTime createdAt,
        List<String> hotelAmenities
) {
}
