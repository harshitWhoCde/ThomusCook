package com.stayscape.service;

import com.stayscape.dto.NearbyPlaceDto;
import com.stayscape.entity.NearbyPlace;
import com.stayscape.entity.PlaceCategory;
import com.stayscape.exception.ResourceNotFoundException;
import com.stayscape.mapper.SmartStayMapper;
import com.stayscape.repository.HotelRepository;
import com.stayscape.repository.NearbyPlaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Provides curated nearby places for the Smart Stay Companion dashboard.
 * Modular design allows future replacement or enrichment via external Places APIs.
 */
@Service
@Transactional(readOnly = true)
public class SmartStayService {

    private final NearbyPlaceRepository nearbyPlaceRepository;
    private final HotelRepository hotelRepository;
    private final SmartStayMapper smartStayMapper;

    public SmartStayService(NearbyPlaceRepository nearbyPlaceRepository,
                            HotelRepository hotelRepository,
                            SmartStayMapper smartStayMapper) {
        this.nearbyPlaceRepository = nearbyPlaceRepository;
        this.hotelRepository = hotelRepository;
        this.smartStayMapper = smartStayMapper;
    }

    public List<NearbyPlaceDto> getNearbyPlaces(Long hotelId, PlaceCategory category) {
        if (!hotelRepository.existsById(hotelId)) {
            throw new ResourceNotFoundException("Hotel not found with ID: " + hotelId);
        }

        List<NearbyPlace> places = (category == null)
                ? nearbyPlaceRepository.findByHotelIdOrderByApproximateDistanceKmAsc(hotelId)
                : nearbyPlaceRepository.findByHotelIdAndCategoryOrderByApproximateDistanceKmAsc(hotelId, category);

        return places.stream()
                .map(smartStayMapper::toNearbyPlaceDto)
                .toList();
    }
}
