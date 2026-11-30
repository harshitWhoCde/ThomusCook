package com.stayscape.service;

import com.stayscape.config.BookingProperties;
import com.stayscape.dto.BookingRequestDto;
import com.stayscape.dto.BookingResponseDto;
import com.stayscape.entity.*;
import com.stayscape.exception.BookingAlreadyCancelledException;
import com.stayscape.exception.InvalidEmailException;
import com.stayscape.exception.RoomUnavailableException;
import com.stayscape.mapper.BookingMapper;
import com.stayscape.repository.BookingRepository;
import com.stayscape.repository.RoomRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceUnitTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RoomRepository roomRepository;

    private BookingService bookingService;
    private Hotel hotel;
    private Room room;

    @BeforeEach
    void setUp() {
        BookingProperties props = new BookingProperties();
        props.setTaxRate(BigDecimal.ZERO);
        BookingCalculationHelper helper = new BookingCalculationHelper(props);
        bookingService = new BookingService(bookingRepository, roomRepository, new BookingMapper(), helper);

        hotel = new Hotel();
        hotel.setId(1L);
        hotel.setName("The Harbour Crest Colaba");
        hotel.setLocation("Mumbai");
        hotel.setAddress("Apollo Bunder, Colaba");
        hotel.setImageUrl("/images/hotels/mumbai.svg");

        room = new Room();
        room.setId(10L);
        room.setHotel(hotel);
        room.setRoomCategory("Deluxe Sea View Suite");
        room.setPricePerNight(new BigDecimal("8500.00"));
        room.setTotalRooms(2);
        room.setCapacity(3);
    }

    @Test
    @DisplayName("Allows booking when rooms are available and calculates authoritative total")
    void shouldCreateBookingWhenRoomsAvailable() {
        LocalDate checkIn = LocalDate.now().plusDays(2);
        LocalDate checkOut = LocalDate.now().plusDays(5);

        BookingRequestDto req = buildRequest(checkIn, checkOut);

        when(roomRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(room));
        when(bookingRepository.sumOverlappingBookedRooms(10L, BookingStatus.CONFIRMED, checkIn, checkOut))
                .thenReturn(1L);
        when(bookingRepository.existsByBookingReferenceIgnoreCase(any())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(99L);
            return b;
        });

        BookingResponseDto response = bookingService.createBooking(req);

        assertNotNull(response.bookingReference());
        assertTrue(response.bookingReference().startsWith("STAY-"));
        assertEquals(3, response.numberOfNights());
        assertEquals(new BigDecimal("25500.00"), response.totalAmount());
        assertEquals(BookingStatus.CONFIRMED, response.bookingStatus());

        verify(roomRepository).findByIdForUpdate(10L);
        verify(bookingRepository).sumOverlappingBookedRooms(10L, BookingStatus.CONFIRMED, checkIn, checkOut);
    }

    @Test
    @DisplayName("Rejects booking when overlapping active bookings exhaust room capacity")
    void shouldRejectBookingWhenCapacityExhausted() {
        LocalDate checkIn = LocalDate.now().plusDays(2);
        LocalDate checkOut = LocalDate.now().plusDays(4);
        BookingRequestDto req = buildRequest(checkIn, checkOut);

        when(roomRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(room));
        when(bookingRepository.sumOverlappingBookedRooms(10L, BookingStatus.CONFIRMED, checkIn, checkOut))
                .thenReturn(2L);

        assertThrows(RoomUnavailableException.class, () -> bookingService.createBooking(req));
        verify(bookingRepository, never()).save(any());
    }

    @Test
    @DisplayName("Cancels active booking, preserves record, and rejects duplicate cancellation")
    void shouldCancelBookingAndPreventDuplicateCancellation() {
        Booking existing = new Booking();
        existing.setId(50L);
        existing.setBookingReference("STAY-2026-XYZ123");
        existing.setCustomerName("Aarav");
        existing.setCustomerEmail("aarav@example.com");
        existing.setHotel(hotel);
        existing.setRoom(room);
        existing.setCheckIn(LocalDate.now().plusDays(3));
        existing.setCheckOut(LocalDate.now().plusDays(5));
        existing.setNumberOfRooms(1);
        existing.setNumberOfNights(2);
        existing.setPricePerNightSnapshot(new BigDecimal("8500.00"));
        existing.setSubtotalAmount(new BigDecimal("17000.00"));
        existing.setTaxAmount(BigDecimal.ZERO);
        existing.setTotalAmount(new BigDecimal("17000.00"));
        existing.setBookingStatus(BookingStatus.CONFIRMED);

        when(bookingRepository.findByBookingReferenceIgnoreCase("STAY-2026-XYZ123"))
                .thenReturn(Optional.of(existing));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> inv.getArgument(0));

        BookingResponseDto cancelled = bookingService.cancelBooking("STAY-2026-XYZ123", "aarav@example.com");

        assertEquals(BookingStatus.CANCELLED, cancelled.bookingStatus());
        ArgumentCaptor<Booking> captor = ArgumentCaptor.forClass(Booking.class);
        verify(bookingRepository).save(captor.capture());
        assertEquals(BookingStatus.CANCELLED, captor.getValue().getBookingStatus());

        assertThrows(BookingAlreadyCancelledException.class,
                () -> bookingService.cancelBooking("STAY-2026-XYZ123", "aarav@example.com"));
    }

    @Test
    @DisplayName("Rejects booking lookup when email does not match")
    void shouldRejectWrongEmailOnRetrieve() {
        Booking existing = new Booking();
        existing.setBookingReference("STAY-2026-ABC111");
        existing.setCustomerEmail("owner@example.com");
        existing.setHotel(hotel);
        existing.setRoom(room);

        when(bookingRepository.findByBookingReferenceIgnoreCase("STAY-2026-ABC111"))
                .thenReturn(Optional.of(existing));

        assertThrows(InvalidEmailException.class,
                () -> bookingService.getBooking("STAY-2026-ABC111", "other@example.com"));
    }

    private BookingRequestDto buildRequest(LocalDate checkIn, LocalDate checkOut) {
        BookingRequestDto req = new BookingRequestDto();
        req.setCustomerName("Aarav Sharma");
        req.setCustomerEmail("aarav@example.com");
        req.setHotelId(1L);
        req.setRoomId(10L);
        req.setCheckIn(checkIn);
        req.setCheckOut(checkOut);
        req.setNumberOfRooms(1);
        return req;
    }
}
