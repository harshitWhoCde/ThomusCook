package com.stayscape.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Saved favourite hotel or nearby place keyed by customer email.
 */
@Entity
@Table(name = "favourites", indexes = {
        @Index(name = "idx_favourites_email", columnList = "customer_email"),
        @Index(name = "idx_favourites_lookup", columnList = "customer_email, favourite_type, hotel_id, nearby_place_id")
})
public class Favourite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nearby_place_id")
    private NearbyPlace nearbyPlace;

    @Enumerated(EnumType.STRING)
    @Column(name = "favourite_type", nullable = false, length = 20)
    private FavouriteType favouriteType;

    @Column(name = "customer_email", nullable = false, length = 150)
    private String customerEmail;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Favourite() {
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

    public NearbyPlace getNearbyPlace() {
        return nearbyPlace;
    }

    public void setNearbyPlace(NearbyPlace nearbyPlace) {
        this.nearbyPlace = nearbyPlace;
    }

    public FavouriteType getFavouriteType() {
        return favouriteType;
    }

    public void setFavouriteType(FavouriteType favouriteType) {
        this.favouriteType = favouriteType;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
