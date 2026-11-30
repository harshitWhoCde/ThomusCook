package com.stayscape.dto;

import com.stayscape.entity.FavouriteType;
import com.stayscape.entity.PlaceCategory;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record FavouriteResponseDto(
        Long id,
        String customerEmail,
        FavouriteType favouriteType,
        Long hotelId,
        String hotelName,
        String hotelLocation,
        String hotelImageUrl,
        BigDecimal startingPricePerNight,
        Long nearbyPlaceId,
        String nearbyPlaceName,
        PlaceCategory nearbyPlaceCategory,
        String nearbyPlaceImageUrl,
        BigDecimal approximateDistanceKm,
        String estimatedTravelTime,
        String nearbyPlaceAddress,
        LocalDateTime createdAt
) {
}
