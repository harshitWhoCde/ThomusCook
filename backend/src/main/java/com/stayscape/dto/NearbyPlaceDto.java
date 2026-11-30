package com.stayscape.dto;

import com.stayscape.entity.PlaceCategory;

import java.math.BigDecimal;

public record NearbyPlaceDto(
        Long id,
        Long hotelId,
        String name,
        PlaceCategory category,
        String description,
        BigDecimal approximateDistanceKm,
        String estimatedTravelTime,
        String imageUrl,
        String address
) {
}
