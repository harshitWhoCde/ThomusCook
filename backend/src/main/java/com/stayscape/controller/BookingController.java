package com.stayscape.controller;

import com.stayscape.dto.BookingRequestDto;
import com.stayscape.dto.BookingResponseDto;
import com.stayscape.dto.CancelBookingRequestDto;
import com.stayscape.service.BookingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * REST endpoints for creating bookings, retrieving bookings via reference + email,
 * and cancelling reservations.
 */
@RestController
@RequestMapping("/api/bookings")
@Validated
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingResponseDto> createBooking(@Valid @RequestBody BookingRequestDto request) {
        BookingResponseDto response = bookingService.createBooking(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{reference}")
    public ResponseEntity<BookingResponseDto> getBooking(
            @PathVariable String reference,
            @RequestParam @NotBlank(message = "Email is required.") @Email(message = "Invalid email format.") String email) {
        return ResponseEntity.ok(bookingService.getBooking(reference, email));
    }

    @PatchMapping("/{reference}/cancel")
    public ResponseEntity<BookingResponseDto> cancelBooking(
            @PathVariable String reference,
            @RequestParam(required = false) String email,
            @RequestBody(required = false) CancelBookingRequestDto body) {
        String effectiveEmail = (email != null && !email.isBlank())
                ? email
                : (body != null ? body.getEmail() : null);
        return ResponseEntity.ok(bookingService.cancelBooking(reference, effectiveEmail));
    }
}
