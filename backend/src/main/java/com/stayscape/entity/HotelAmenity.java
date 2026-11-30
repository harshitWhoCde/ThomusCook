package com.stayscape.entity;

import jakarta.persistence.*;

/**
 * Amenity offered by a hotel (e.g., High-Speed Wi-Fi, Rooftop Pool).
 */
@Entity
@Table(name = "hotel_amenities",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_hotel_amenity", columnNames = {"hotel_id", "amenity_name"})
        },
        indexes = {
                @Index(name = "idx_amenities_hotel", columnList = "hotel_id")
        })
public class HotelAmenity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(name = "amenity_name", nullable = false, length = 100)
    private String amenityName;

    public HotelAmenity() {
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

    public String getAmenityName() {
        return amenityName;
    }

    public void setAmenityName(String amenityName) {
        this.amenityName = amenityName;
    }
}
