package com.stayscape.repository;

import com.stayscape.entity.Favourite;
import com.stayscape.entity.FavouriteType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Data access layer for saved {@link Favourite} hotels and nearby places.
 */
@Repository
public interface FavouriteRepository extends JpaRepository<Favourite, Long> {

    @Query("""
            SELECT f FROM Favourite f
            JOIN FETCH f.hotel
            LEFT JOIN FETCH f.nearbyPlace
            WHERE LOWER(f.customerEmail) = LOWER(:email)
            ORDER BY f.createdAt DESC
            """)
    List<Favourite> findByCustomerEmailIgnoreCaseOrderByCreatedAtDesc(@Param("email") String email);

    Optional<Favourite> findByCustomerEmailIgnoreCaseAndFavouriteTypeAndHotelIdAndNearbyPlaceIsNull(
            String customerEmail, FavouriteType favouriteType, Long hotelId);

    Optional<Favourite> findByCustomerEmailIgnoreCaseAndFavouriteTypeAndHotelIdAndNearbyPlaceId(
            String customerEmail, FavouriteType favouriteType, Long hotelId, Long nearbyPlaceId);
}
