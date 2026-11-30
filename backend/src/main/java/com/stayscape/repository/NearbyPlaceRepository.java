package com.stayscape.repository;

import com.stayscape.entity.NearbyPlace;
import com.stayscape.entity.PlaceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Data access layer for Smart Stay Companion {@link NearbyPlace} records.
 */
@Repository
public interface NearbyPlaceRepository extends JpaRepository<NearbyPlace, Long> {

    List<NearbyPlace> findByHotelIdOrderByApproximateDistanceKmAsc(Long hotelId);

    List<NearbyPlace> findByHotelIdAndCategoryOrderByApproximateDistanceKmAsc(Long hotelId, PlaceCategory category);
}
