package com.stayscape.dto;

import com.stayscape.entity.FavouriteType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class FavouriteRequestDto {

    @NotBlank(message = "Customer email is required.")
    @Email(message = "Please provide a valid email address.")
    private String customerEmail;

    @NotNull(message = "Hotel ID is required.")
    @Positive(message = "Hotel ID must be a positive number.")
    private Long hotelId;

    private Long nearbyPlaceId;

    @NotNull(message = "Favourite type is required.")
    private FavouriteType favouriteType;

    public FavouriteRequestDto() {
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public Long getHotelId() {
        return hotelId;
    }

    public void setHotelId(Long hotelId) {
        this.hotelId = hotelId;
    }

    public Long getNearbyPlaceId() {
        return nearbyPlaceId;
    }

    public void setNearbyPlaceId(Long nearbyPlaceId) {
        this.nearbyPlaceId = nearbyPlaceId;
    }

    public FavouriteType getFavouriteType() {
        return favouriteType;
    }

    public void setFavouriteType(FavouriteType favouriteType) {
        this.favouriteType = favouriteType;
    }
}
