package com.stayscape.service;

import com.stayscape.dto.FavouriteRequestDto;
import com.stayscape.dto.FavouriteResponseDto;
import com.stayscape.entity.*;
import com.stayscape.exception.BadRequestException;
import com.stayscape.exception.InvalidEmailException;
import com.stayscape.exception.ResourceNotFoundException;
import com.stayscape.mapper.SmartStayMapper;
import com.stayscape.repository.FavouriteRepository;
import com.stayscape.repository.HotelRepository;
import com.stayscape.repository.NearbyPlaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

/**
 * Manages customer-saved favourite hotels and Smart Stay nearby places keyed by email.
 */
@Service
public class FavouriteService {

    private final FavouriteRepository favouriteRepository;
    private final HotelRepository hotelRepository;
    private final NearbyPlaceRepository nearbyPlaceRepository;
    private final SmartStayMapper smartStayMapper;

    public FavouriteService(FavouriteRepository favouriteRepository,
                            HotelRepository hotelRepository,
                            NearbyPlaceRepository nearbyPlaceRepository,
                            SmartStayMapper smartStayMapper) {
        this.favouriteRepository = favouriteRepository;
        this.hotelRepository = hotelRepository;
        this.nearbyPlaceRepository = nearbyPlaceRepository;
        this.smartStayMapper = smartStayMapper;
    }

    @Transactional(readOnly = true)
    public List<FavouriteResponseDto> getFavouritesByEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("Customer email is required to view favourites.");
        }
        return favouriteRepository.findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(email.trim()).stream()
                .map(smartStayMapper::toFavouriteDto)
                .toList();
    }

    @Transactional
    public FavouriteResponseDto addFavourite(FavouriteRequestDto request) {
        String normalizedEmail = request.getCustomerEmail().trim().toLowerCase();

        Hotel hotel = hotelRepository.findById(request.getHotelId())
                .orElseThrow(() -> new ResourceNotFoundException("Hotel not found with ID: " + request.getHotelId()));

        NearbyPlace nearbyPlace = null;
        if (request.getFavouriteType() == FavouriteType.NEARBY_PLACE) {
            if (request.getNearbyPlaceId() == null) {
                throw new BadRequestException("nearbyPlaceId is required when saving a nearby place favourite.");
            }
            nearbyPlace = nearbyPlaceRepository.findById(request.getNearbyPlaceId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Nearby place not found with ID: " + request.getNearbyPlaceId()));
            if (!nearbyPlace.getHotel().getId().equals(hotel.getId())) {
                throw new BadRequestException("Nearby place does not belong to the specified hotel.");
            }

            Optional<Favourite> existing = favouriteRepository
                    .findByCustomerEmailIgnoreCaseAndFavouriteTypeAndHotelIdAndNearbyPlaceId(
                            normalizedEmail, FavouriteType.NEARBY_PLACE, hotel.getId(), nearbyPlace.getId());
            if (existing.isPresent()) {
                return smartStayMapper.toFavouriteDto(existing.get());
            }
        } else {
            Optional<Favourite> existing = favouriteRepository
                    .findByCustomerEmailIgnoreCaseAndFavouriteTypeAndHotelIdAndNearbyPlaceIsNull(
                            normalizedEmail, FavouriteType.HOTEL, hotel.getId());
            if (existing.isPresent()) {
                return smartStayMapper.toFavouriteDto(existing.get());
            }
        }

        Favourite favourite = new Favourite();
        favourite.setCustomerEmail(normalizedEmail);
        favourite.setHotel(hotel);
        favourite.setNearbyPlace(nearbyPlace);
        favourite.setFavouriteType(request.getFavouriteType());

        Favourite saved = favouriteRepository.save(favourite);
        return smartStayMapper.toFavouriteDto(saved);
    }

    @Transactional
    public void removeFavourite(Long id, String email) {
        Favourite favourite = favouriteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Favourite not found with ID: " + id));

        if (email != null && !email.isBlank()
                && !favourite.getCustomerEmail().equalsIgnoreCase(email.trim())) {
            throw new InvalidEmailException("This favourite does not belong to the specified email.");
        }

        favouriteRepository.delete(favourite);
    }
}
