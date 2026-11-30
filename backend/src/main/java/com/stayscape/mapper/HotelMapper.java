package com.stayscape.mapper;

import com.stayscape.dto.*;
import com.stayscape.entity.Hotel;
import com.stayscape.entity.HotelAmenity;
import com.stayscape.entity.HotelImage;
import com.stayscape.entity.Room;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

/**
 * Maps {@link Hotel}, {@link Room}, and {@link HotelImage} entities to API DTOs.
 */
@Component
public class HotelMapper {

    public HotelSummaryDto toSummaryDto(Hotel hotel) {
        Room primaryRoom = hotel.getRooms().stream()
                .min(Comparator.comparing(Room::getPricePerNight))
                .orElse(null);

        BigDecimal startingPrice = primaryRoom != null ? primaryRoom.getPricePerNight() : BigDecimal.ZERO;
        String roomCategory = primaryRoom != null ? primaryRoom.getRoomCategory() : "Standard Room";
        Integer capacity = primaryRoom != null ? primaryRoom.getCapacity() : 2;
        Integer totalRooms = primaryRoom != null ? primaryRoom.getTotalRooms() : 0;

        List<String> amenities = hotel.getAmenities().stream()
                .map(HotelAmenity::getAmenityName)
                .toList();

        return new HotelSummaryDto(
                hotel.getId(),
                hotel.getName(),
                hotel.getLocation(),
                hotel.getAddress(),
                buildShortDescription(hotel.getDescription()),
                hotel.getImageUrl(),
                hotel.getRating(),
                startingPrice,
                roomCategory,
                capacity,
                totalRooms,
                amenities
        );
    }

    public HotelDetailDto toDetailDto(Hotel hotel) {
        List<HotelImageDto> images = hotel.getImages().stream()
                .map(this::toImageDto)
                .toList();

        List<RoomDto> rooms = hotel.getRooms().stream()
                .map(this::toRoomDto)
                .toList();

        List<String> amenities = hotel.getAmenities().stream()
                .map(HotelAmenity::getAmenityName)
                .toList();

        return new HotelDetailDto(
                hotel.getId(),
                hotel.getName(),
                hotel.getLocation(),
                hotel.getAddress(),
                hotel.getDescription(),
                hotel.getImageUrl(),
                hotel.getRating(),
                images,
                rooms,
                amenities
        );
    }

    public HotelImageDto toImageDto(HotelImage image) {
        return new HotelImageDto(
                image.getId(),
                image.getImageUrl(),
                image.getCaption(),
                image.getDisplayOrder()
        );
    }

    public RoomDto toRoomDto(Room room) {
        return new RoomDto(
                room.getId(),
                room.getRoomCategory(),
                room.getPricePerNight(),
                room.getTotalRooms(),
                room.getCapacity(),
                room.getDescription()
        );
    }

    private String buildShortDescription(String description) {
        if (description == null || description.length() <= 135) {
            return description;
        }
        return description.substring(0, 132).trim() + "...";
    }
}
