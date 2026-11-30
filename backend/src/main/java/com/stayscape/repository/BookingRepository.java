package com.stayscape.repository;

import com.stayscape.entity.Booking;
import com.stayscape.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

/**
 * Data access layer for {@link Booking} records and overlap capacity queries.
 */
@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("""
            SELECT b FROM Booking b
            JOIN FETCH b.hotel
            JOIN FETCH b.room
            WHERE UPPER(b.bookingReference) = UPPER(:bookingReference)
            """)
    Optional<Booking> findByBookingReferenceIgnoreCase(@Param("bookingReference") String bookingReference);

    boolean existsByBookingReferenceIgnoreCase(String bookingReference);

    /**
     * Sums booked rooms across all active (CONFIRMED) bookings whose stay dates overlap
     * with the requested [checkIn, checkOut) range.
     * Overlap condition: existingCheckIn < requestedCheckOut AND existingCheckOut > requestedCheckIn.
     */
    @Query("""
            SELECT COALESCE(SUM(b.numberOfRooms), 0)
            FROM Booking b
            WHERE b.room.id = :roomId
              AND b.bookingStatus = :status
              AND b.checkIn < :checkOut
              AND b.checkOut > :checkIn
            """)
    long sumOverlappingBookedRooms(@Param("roomId") Long roomId,
                                   @Param("status") BookingStatus status,
                                   @Param("checkIn") LocalDate checkIn,
                                   @Param("checkOut") LocalDate checkOut);
}
