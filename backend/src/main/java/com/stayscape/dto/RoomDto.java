package com.stayscape.dto;

import java.math.BigDecimal;

public record RoomDto(
        Long id,
        String roomCategory,
        BigDecimal pricePerNight,
        Integer totalRooms,
        Integer capacity,
        String description
) {
}
