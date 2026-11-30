package com.stayscape.controller;

import com.stayscape.dto.AvailabilityResponseDto;
import com.stayscape.dto.HotelDetailDto;
import com.stayscape.dto.HotelSummaryDto;
import com.stayscape.service.HotelService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * REST endpoints for browsing hotels, searching by location/keyword,
 * viewing details, and checking date-based room availability.
 */
@RestController
@RequestMapping("/api/hotels")
public class HotelController {

    private final HotelService hotelService;

    public HotelController(HotelService hotelService) {
        this.hotelService = hotelService;
    }

    @GetMapping
    public ResponseEntity<List<HotelSummaryDto>> getAllHotels(
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(hotelService.getAllHotels(sort));
    }

    @GetMapping("/search")
    public ResponseEntity<List<HotelSummaryDto>> searchHotels(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(hotelService.searchHotels(location, query, sort));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HotelDetailDto> getHotelById(@PathVariable Long id) {
        return ResponseEntity.ok(hotelService.getHotelById(id));
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<AvailabilityResponseDto> checkAvailability(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
            @RequestParam(required = false) Long roomId) {
        return ResponseEntity.ok(hotelService.checkAvailability(id, checkIn, checkOut, roomId));
    }
}
