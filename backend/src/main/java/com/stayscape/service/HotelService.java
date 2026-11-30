package com.stayscape.service;

import com.stayscape.dto.AvailabilityResponseDto;
import com.stayscape.dto.HotelDetailDto;
import com.stayscape.dto.HotelSummaryDto;
import com.stayscape.entity.BookingStatus;
import com.stayscape.entity.Hotel;
import com.stayscape.entity.Room;
import com.stayscape.exception.BadRequestException;
import com.stayscape.exception.ResourceNotFoundException;
import com.stayscape.mapper.HotelMapper;
import com.stayscape.repository.BookingRepository;
import com.stayscape.repository.HotelRepository;
import com.stayscape.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;

/**
 * Handles hotel browsing, location/keyword search, sorting, details retrieval,
 * and room availability computation.
 */
@Service
@Transactional(readOnly = true)
public class HotelService {

    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final HotelMapper hotelMapper;
    private final BookingCalculationHelper calculationHelper;

    public HotelService(HotelRepository hotelRepository,
                        RoomRepository roomRepository,
                        BookingRepository bookingRepository,
                        HotelMapper hotelMapper,
                        BookingCalculationHelper calculationHelper) {
        this.hotelRepository = hotelRepository;
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
        this.hotelMapper = hotelMapper;
        this.calculationHelper = calculationHelper;
    }

    public List<HotelSummaryDto> getAllHotels(String sort) {
        List<HotelSummaryDto> list = hotelRepository.findAll().stream()
                .map(hotelMapper::toSummaryDto)
                .toList();
        return applySort(list, sort);
    }

    public List<HotelSummaryDto> searchHotels(String location, String query, String sort) {
        String normalizedLocation = location != null ? location.trim() : null;
        String normalizedQuery = query != null ? query.trim() : null;

        List<HotelSummaryDto> results = hotelRepository.searchHotels(normalizedLocation, normalizedQuery).stream()
                .map(hotelMapper::toSummaryDto)
                .toList();
        return applySort(results, sort);
    }

    public HotelDetailDto getHotelById(Long hotelId) {
        Hotel hotel = hotelRepository.findById(hotelId)
                .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with ID: " + hotelId));
        return hotelMapper.toDetailDto(hotel);
    }

    public AvailabilityResponseDto checkAvailability(Long hotelId, LocalDate checkIn, LocalDate checkOut, Long roomId) {
        int nights = calculationHelper.calculateNights(checkIn, checkOut);

        Hotel hotel = hotelRepository.findById(hotelId)
                .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with ID: " + hotelId));

        Room room = resolveRoom(hotel, roomId);

        long overlappingBooked = bookingRepository.sumOverlappingBookedRooms(
                room.getId(), BookingStatus.CONFIRMED, checkIn, checkOut);

        int totalRooms = room.getTotalRooms();
        int bookedRooms = (int) overlappingBooked;
        int availableRooms = Math.max(0, totalRooms - bookedRooms);

        BookingCalculationHelper.PriceBreakdown pricing =
                calculationHelper.calculatePricing(room.getPricePerNight(), nights, 1);

        return new AvailabilityResponseDto(
                hotel.getId(),
                hotel.getName(),
                room.getId(),
                room.getRoomCategory(),
                checkIn,
                checkOut,
                nights,
                room.getPricePerNight(),
                totalRooms,
                bookedRooms,
                availableRooms,
                availableRooms > 0,
                pricing.subtotalAmount(),
                pricing.taxRate(),
                pricing.taxAmount(),
                pricing.totalAmount()
        );
    }

    private Room resolveRoom(Hotel hotel, Long roomId) {
        if (roomId != null) {
            Room room = roomRepository.findById(roomId)
                    .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + roomId));
            if (!room.getHotel().getId().equals(hotel.getId())) {
                throw new BadRequestException("Selected room does not belong to hotel ID: " + hotel.getId());
            }
            return room;
        }
        return hotel.getRooms().stream()
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("No rooms configured for hotel: " + hotel.getName()));
    }

    private List<HotelSummaryDto> applySort(List<HotelSummaryDto> hotels, String sort) {
        if (sort == null || sort.isBlank()) {
            return hotels;
        }
        return switch (sort.trim().toLowerCase()) {
            case "price_asc" -> hotels.stream()
                    .sorted(Comparator.comparing(HotelSummaryDto::startingPricePerNight))
                    .toList();
            case "price_desc" -> hotels.stream()
                    .sorted(Comparator.comparing(HotelSummaryDto::startingPricePerNight).reversed())
                    .toList();
            case "rating_desc" -> hotels.stream()
                    .sorted(Comparator.comparing(HotelSummaryDto::rating).reversed())
                    .toList();
            default -> hotels;
        };
    }
}
