package com.stayscape.dto;

import java.math.BigDecimal;
import java.util.List;

public record HotelDetailDto(
        Long id,
        String name,
        String location,
        String address,
        String description,
        String imageUrl,
        BigDecimal rating,
        List<HotelImageDto> images,
        List<RoomDto> rooms,
        List<String> amenities
) {
}
