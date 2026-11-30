package com.stayscape.service;

import com.stayscape.config.BookingProperties;
import com.stayscape.exception.InvalidBookingDatesException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * Single authoritative backend source of truth for booking date validation,
 * night counts, and BigDecimal monetary calculations.
 */
@Component
public class BookingCalculationHelper {

    private final BookingProperties bookingProperties;
    private final Clock clock;

    @Autowired
    public BookingCalculationHelper(BookingProperties bookingProperties) {
        this(bookingProperties, Clock.systemDefaultZone());
    }

    public BookingCalculationHelper(BookingProperties bookingProperties, Clock clock) {
        this.bookingProperties = bookingProperties;
        this.clock = clock;
    }

    public void validateDates(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) {
            throw new InvalidBookingDatesException("Both check-in and check-out dates are required.");
        }
        LocalDate today = LocalDate.now(clock);
        if (checkIn.isBefore(today)) {
            throw new InvalidBookingDatesException("Check-in date cannot be in the past.");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new InvalidBookingDatesException("Check-out date must be after check-in date.");
        }
    }

    public int calculateNights(LocalDate checkIn, LocalDate checkOut) {
        validateDates(checkIn, checkOut);
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        if (nights <= 0) {
            throw new InvalidBookingDatesException("Stay duration must be at least 1 night.");
        }
        return (int) nights;
    }

    public PriceBreakdown calculatePricing(BigDecimal pricePerNight, int nights, int numberOfRooms) {
        if (pricePerNight == null || pricePerNight.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Price per night must be positive.");
        }
        if (nights <= 0 || numberOfRooms <= 0) {
            throw new IllegalArgumentException("Nights and number of rooms must be positive.");
        }

        BigDecimal subtotal = pricePerNight
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(numberOfRooms))
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal taxRate = bookingProperties.getTaxRate() != null
                ? bookingProperties.getTaxRate()
                : BigDecimal.ZERO;

        BigDecimal taxAmount = subtotal
                .multiply(taxRate)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal totalAmount = subtotal
                .add(taxAmount)
                .setScale(2, RoundingMode.HALF_UP);

        return new PriceBreakdown(subtotal, taxRate, taxAmount, totalAmount);
    }

    public record PriceBreakdown(
            BigDecimal subtotalAmount,
            BigDecimal taxRate,
            BigDecimal taxAmount,
            BigDecimal totalAmount
    ) {
    }
}
