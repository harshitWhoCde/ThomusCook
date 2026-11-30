package com.stayscape.entity;

import jakarta.persistence.*;

/**
 * Gallery image associated with a hotel for the details view.
 */
@Entity
@Table(name = "hotel_images", indexes = {
        @Index(name = "idx_hotel_images_hotel", columnList = "hotel_id, display_order")
})
public class HotelImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "hotel_id", nullable = false)
    private Hotel hotel;

    @Column(name = "image_url", nullable = false, length = 500)
    private String imageUrl;

    @Column(length = 150)
    private String caption;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 1;

    public HotelImage() {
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

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getCaption() {
        return caption;
    }

    public void setCaption(String caption) {
        this.caption = caption;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }
}
