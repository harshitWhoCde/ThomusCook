package com.stayscape.dto;

import java.math.BigDecimal;
import java.util.List;

public record HotelSummaryDto(
        Long id,
        String name,
        String location,
        String address,
        String shortDescription,
        String imageUrl,
        BigDecimal rating,
        BigDecimal startingPricePerNight,
        String roomCategory,
        Integer capacity,
        Integer totalRooms,
        List<String> amenities
) {
}
