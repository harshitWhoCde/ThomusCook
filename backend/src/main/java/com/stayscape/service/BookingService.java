package com.stayscape.service;

import com.stayscape.dto.BookingRequestDto;
import com.stayscape.dto.BookingResponseDto;
import com.stayscape.entity.Booking;
import com.stayscape.entity.BookingStatus;
import com.stayscape.entity.Room;
import com.stayscape.exception.*;
import com.stayscape.mapper.BookingMapper;
import com.stayscape.repository.BookingRepository;
import com.stayscape.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Year;

/**
 * Core transactional service managing booking creation (with pessimistic row locking),
 * authoritative backend pricing, secure retrieval by reference + email, and cancellation.
 */
@Service
public class BookingService {

    private static final String REFERENCE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final BookingMapper bookingMapper;
    private final BookingCalculationHelper calculationHelper;

    public BookingService(BookingRepository bookingRepository,
                          RoomRepository roomRepository,
                          BookingMapper bookingMapper,
                          BookingCalculationHelper calculationHelper) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.bookingMapper = bookingMapper;
        this.calculationHelper = calculationHelper;
    }

    /**
     * Creates a confirmed booking inside a database transaction.
     * Acquires a PESSIMISTIC_WRITE lock on the Room record before checking overlapping
     * CONFIRMED bookings so simultaneous requests for the last room cannot overbook.
     */
    @Transactional
    public BookingResponseDto createBooking(BookingRequestDto request) {
        int nights = calculationHelper.calculateNights(request.getCheckIn(), request.getCheckOut());

        int requestedRooms = request.getNumberOfRooms() != null ? request.getNumberOfRooms() : 1;
        if (requestedRooms <= 0) {
            throw new BadRequestException("Number of rooms must be at least 1.");
        }

        // Lock the Room row (SELECT ... FOR UPDATE) to serialize concurrent bookings for this room
        Room room = roomRepository.findByIdForUpdate(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + request.getRoomId()));

        if (!room.getHotel().getId().equals(request.getHotelId())) {
            throw new BadRequestException("Selected room does not belong to the specified hotel.");
        }

        long overlappingBooked = bookingRepository.sumOverlappingBookedRooms(
                room.getId(),
                BookingStatus.CONFIRMED,
                request.getCheckIn(),
                request.getCheckOut()
        );

        int availableRooms = room.getTotalRooms() - (int) overlappingBooked;
        if (availableRooms < requestedRooms) {
            throw new RoomUnavailableException(
                    availableRooms <= 0
                            ? "No rooms are available for the selected dates. Please choose different dates."
                            : "Only " + availableRooms + " room(s) available for the selected dates."
            );
        }

        BookingCalculationHelper.PriceBreakdown pricing =
                calculationHelper.calculatePricing(room.getPricePerNight(), nights, requestedRooms);

        Booking booking = new Booking();
        booking.setBookingReference(generateUniqueReference());
        booking.setCustomerName(request.getCustomerName().trim());
        booking.setCustomerEmail(request.getCustomerEmail().trim().toLowerCase());
        booking.setHotel(room.getHotel());
        booking.setRoom(room);
        booking.setCheckIn(request.getCheckIn());
        booking.setCheckOut(request.getCheckOut());
        booking.setNumberOfRooms(requestedRooms);
        booking.setNumberOfNights(nights);
        booking.setPricePerNightSnapshot(room.getPricePerNight());
        booking.setSubtotalAmount(pricing.subtotalAmount());
        booking.setTaxAmount(pricing.taxAmount());
        booking.setTotalAmount(pricing.totalAmount());
        booking.setBookingStatus(BookingStatus.CONFIRMED);

        Booking saved = bookingRepository.save(booking);
        return bookingMapper.toResponseDto(saved, pricing.taxRate());
    }

    /**
     * Retrieves a booking only when both booking reference and customer email match.
     */
    @Transactional(readOnly = true)
    public BookingResponseDto getBooking(String reference, String email) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("Customer email is required to retrieve a booking.");
        }

        Booking booking = bookingRepository.findByBookingReferenceIgnoreCase(reference.trim())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No booking found with reference: " + reference.trim()));

        if (!booking.getCustomerEmail().equalsIgnoreCase(email.trim())) {
            throw new InvalidEmailException("The email address does not match this booking reference.");
        }

        return bookingMapper.toResponseDto(booking, inferTaxRate(booking));
    }

    /**
     * Cancels an active booking while preserving the historical record and releasing
     * room inventory for overlapping date checks.
     */
    @Transactional
    public BookingResponseDto cancelBooking(String reference, String email) {
        Booking booking = bookingRepository.findByBookingReferenceIgnoreCase(reference.trim())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No booking found with reference: " + reference.trim()));

        if (email != null && !email.isBlank()
                && !booking.getCustomerEmail().equalsIgnoreCase(email.trim())) {
            throw new InvalidEmailException("The email address does not match this booking reference.");
        }

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new BookingAlreadyCancelledException("This booking has already been cancelled.");
        }

        booking.setBookingStatus(BookingStatus.CANCELLED);
        Booking updated = bookingRepository.save(booking);
        return bookingMapper.toResponseDto(updated, inferTaxRate(updated));
    }

    private String generateUniqueReference() {
        String year = String.valueOf(Year.now().getValue());
        for (int attempt = 0; attempt < 10; attempt++) {
            StringBuilder suffix = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                suffix.append(REFERENCE_CHARS.charAt(RANDOM.nextInt(REFERENCE_CHARS.length())));
            }
            String candidate = "STAY-" + year + "-" + suffix;
            if (!bookingRepository.existsByBookingReferenceIgnoreCase(candidate)) {
                return candidate;
            }
        }
        return "STAY-" + year + "-" + System.currentTimeMillis() % 1_000_000;
    }

    private java.math.BigDecimal inferTaxRate(Booking booking) {
        if (booking.getSubtotalAmount() == null
                || booking.getSubtotalAmount().compareTo(java.math.BigDecimal.ZERO) == 0
                || booking.getTaxAmount() == null) {
            return java.math.BigDecimal.ZERO;
        }
        return booking.getTaxAmount().divide(booking.getSubtotalAmount(), 4, java.math.RoundingMode.HALF_UP);
    }
}
