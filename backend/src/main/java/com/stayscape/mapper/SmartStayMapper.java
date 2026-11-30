package com.stayscape.mapper;

import com.stayscape.dto.FavouriteResponseDto;
import com.stayscape.dto.NearbyPlaceDto;
import com.stayscape.entity.Favourite;
import com.stayscape.entity.NearbyPlace;
import com.stayscape.entity.Room;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;

/**
 * Maps {@link NearbyPlace} and {@link Favourite} entities to Smart Stay Companion DTOs.
 */
@Component
public class SmartStayMapper {

    public NearbyPlaceDto toNearbyPlaceDto(NearbyPlace place) {
        return new NearbyPlaceDto(
                place.getId(),
                place.getHotel().getId(),
                place.getName(),
                place.getCategory(),
                place.getDescription(),
                place.getApproximateDistanceKm(),
                place.getEstimatedTravelTime(),
                place.getImageUrl(),
                place.getAddress()
        );
    }

    public FavouriteResponseDto toFavouriteDto(Favourite favourite) {
        BigDecimal startingPrice = favourite.getHotel().getRooms().stream()
                .map(Room::getPricePerNight)
                .min(Comparator.naturalOrder())
                .orElse(BigDecimal.ZERO);

        NearbyPlace place = favourite.getNearbyPlace();

        return new FavouriteResponseDto(
                favourite.getId(),
                favourite.getCustomerEmail(),
                favourite.getFavouriteType(),
                favourite.getHotel().getId(),
                favourite.getHotel().getName(),
                favourite.getHotel().getLocation(),
                favourite.getHotel().getImageUrl(),
                startingPrice,
                place != null ? place.getId() : null,
                place != null ? place.getName() : null,
                place != null ? place.getCategory() : null,
                place != null ? place.getImageUrl() : null,
                place != null ? place.getApproximateDistanceKm() : null,
                place != null ? place.getEstimatedTravelTime() : null,
                place != null ? place.getAddress() : null,
                favourite.getCreatedAt()
        );
    }
}
