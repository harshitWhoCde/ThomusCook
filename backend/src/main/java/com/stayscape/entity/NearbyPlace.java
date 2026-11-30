package com.stayscape.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * Curated nearby attraction, restaurant, shopping spot, transport hub, or essential service
 * linked to a hotel for the Smart Stay Companion experience.
 */
@Entity
@Table(name = "nearby_places", indexes = {
        @Index(name = "idx_nearby_hotel_category", columnList = "hotel_id, category")
})
public class NearbyPlace {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PlaceCategory category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "approximate_distance_km", nullable = false, precision = 5, scale = 2)
    private BigDecimal approximateDistanceKm;

    @Column(name = "estimated_travel_time", nullable = false, length = 50)
    private String estimatedTravelTime;

    @Column(name = "image_url", nullable = false, length = 500)
    private String imageUrl;

    @Column(nullable = false, length = 255)
    private String address;

    public NearbyPlace() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Hotel getHotel() {
        return hotel;
    }

    public void setHotel(Hotel hotel) {
        this.hotel = hotel;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public PlaceCategory getCategory() {
        return category;
    }

    public void setCategory(PlaceCategory category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getApproximateDistanceKm() {
        return approximateDistanceKm;
    }

    public void setApproximateDistanceKm(BigDecimal approximateDistanceKm) {
        this.approximateDistanceKm = approximateDistanceKm;
    }

    public String getEstimatedTravelTime() {
        return estimatedTravelTime;
    }

    public void setEstimatedTravelTime(String estimatedTravelTime) {
        this.estimatedTravelTime = estimatedTravelTime;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }
}
