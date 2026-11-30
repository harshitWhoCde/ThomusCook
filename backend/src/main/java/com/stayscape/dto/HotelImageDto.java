package com.stayscape.dto;

public record HotelImageDto(
        Long id,
        String imageUrl,
        String caption,
        Integer displayOrder
) {
}
