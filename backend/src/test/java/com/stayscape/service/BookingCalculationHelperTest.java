package com.stayscape.service;

import com.stayscape.config.BookingProperties;
import com.stayscape.exception.InvalidBookingDatesException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

import static org.junit.jupiter.api.Assertions.*;

class BookingCalculationHelperTest {

    private static final LocalDate FIXED_TODAY = LocalDate.of(2026, 12, 1);
    private BookingProperties bookingProperties;
    private BookingCalculationHelper helper;

    @BeforeEach
    void setUp() {
        bookingProperties = new BookingProperties();
        bookingProperties.setTaxRate(BigDecimal.ZERO);
        Clock fixedClock = Clock.fixed(
                FIXED_TODAY.atStartOfDay(ZoneId.of("Asia/Kolkata")).toInstant(),
                ZoneId.of("Asia/Kolkata")
        );
        helper = new BookingCalculationHelper(bookingProperties, fixedClock);
    }

    @Test
    @DisplayName("Calculates number of nights correctly as checkOut - checkIn")
    void shouldCalculateNightsCorrectly() {
        int nights = helper.calculateNights(
                LocalDate.of(2026, 12, 5),
                LocalDate.of(2026, 12, 9)
        );
        assertEquals(4, nights);
    }

    @Test
    @DisplayName("Calculates total booking amount accurately using BigDecimal")
    void shouldCalculateTotalAmountCorrectly() {
        BookingCalculationHelper.PriceBreakdown breakdown =
                helper.calculatePricing(new BigDecimal("8500.00"), 3, 1);

        assertEquals(new BigDecimal("25500.00"), breakdown.subtotalAmount());
        assertEquals(new BigDecimal("0.00"), breakdown.taxAmount());
        assertEquals(new BigDecimal("25500.00"), breakdown.totalAmount());
    }

    @Test
    @DisplayName("Applies configured tax rate accurately when non-zero")
    void shouldApplyConfiguredTaxRate() {
        bookingProperties.setTaxRate(new BigDecimal("0.12"));

        BookingCalculationHelper.PriceBreakdown breakdown =
                helper.calculatePricing(new BigDecimal("5000.00"), 2, 1);

        assertEquals(new BigDecimal("10000.00"), breakdown.subtotalAmount());
        assertEquals(new BigDecimal("1200.00"), breakdown.taxAmount());
        assertEquals(new BigDecimal("11200.00"), breakdown.totalAmount());
    }

    @Test
    @DisplayName("Rejects past check-in date")
    void shouldRejectPastCheckIn() {
        LocalDate yesterday = FIXED_TODAY.minusDays(1);
        LocalDate tomorrow = FIXED_TODAY.plusDays(1);

        InvalidBookingDatesException ex = assertThrows(
                InvalidBookingDatesException.class,
                () -> helper.validateDates(yesterday, tomorrow)
        );
        assertTrue(ex.getMessage().toLowerCase().contains("past"));
    }

    @Test
    @DisplayName("Rejects check-out equal to or before check-in")
    void shouldRejectCheckOutNotAfterCheckIn() {
        LocalDate checkIn = FIXED_TODAY.plusDays(3);

        assertThrows(InvalidBookingDatesException.class,
                () -> helper.validateDates(checkIn, checkIn));

        assertThrows(InvalidBookingDatesException.class,
                () -> helper.validateDates(checkIn, checkIn.minusDays(1)));
    }
}
