package com.stayscape.mapper;

import com.stayscape.dto.BookingResponseDto;
import com.stayscape.entity.Booking;
import com.stayscape.entity.HotelAmenity;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Maps {@link Booking} entities to {@link BookingResponseDto}.
 */
@Component
public class BookingMapper {

    public BookingResponseDto toResponseDto(Booking booking, BigDecimal configuredTaxRate) {
        List<String> amenities = booking.getHotel().getAmenities().stream()
                .map(HotelAmenity::getAmenityName)
                .toList();

        return new BookingResponseDto(
                booking.getId(),
                booking.getBookingReference(),
                booking.getCustomerName(),
                booking.getCustomerEmail(),
                booking.getHotel().getId(),
                booking.getHotel().getName(),
                booking.getHotel().getLocation(),
                booking.getHotel().getAddress(),
                booking.getHotel().getImageUrl(),
                booking.getRoom().getId(),
                booking.getRoom().getRoomCategory(),
                booking.getCheckIn(),
                booking.getCheckOut(),
                booking.getNumberOfRooms(),
                booking.getNumberOfNights(),
                booking.getPricePerNightSnapshot(),
                booking.getSubtotalAmount(),
                configuredTaxRate != null ? configuredTaxRate : BigDecimal.ZERO,
                booking.getTaxAmount(),
                booking.getTotalAmount(),
                booking.getBookingStatus(),
                booking.getCreatedAt(),
                amenities
        );
    }
}
