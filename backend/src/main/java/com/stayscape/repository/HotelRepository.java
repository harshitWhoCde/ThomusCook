package com.stayscape.repository;

import com.stayscape.entity.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Data access layer for {@link Hotel} entities.
 */
@Repository
public interface HotelRepository extends JpaRepository<Hotel, Long> {

    List<Hotel> findByLocationContainingIgnoreCaseOrderByIdAsc(String location);

    @Query("""
            SELECT h FROM Hotel h
            WHERE (:location IS NULL OR :location = '' OR LOWER(h.location) LIKE LOWER(CONCAT('%', :location, '%')))
              AND (:query IS NULL OR :query = '' OR LOWER(h.name) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(h.location) LIKE LOWER(CONCAT('%', :query, '%'))
                   OR LOWER(h.description) LIKE LOWER(CONCAT('%', :query, '%')))
            ORDER BY h.id ASC
            """)
    List<Hotel> searchHotels(@Param("location") String location, @Param("query") String query);
}
