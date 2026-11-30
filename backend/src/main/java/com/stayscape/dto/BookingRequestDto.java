package com.stayscape.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public class BookingRequestDto {

    @NotBlank(message = "Customer name is required.")
    @Size(min = 2, max = 120, message = "Customer name must be between 2 and 120 characters.")
    private String customerName;

    @NotBlank(message = "Customer email is required.")
    @Email(message = "Please provide a valid email address.")
    @Size(max = 150, message = "Email must not exceed 150 characters.")
    private String customerEmail;

    @NotNull(message = "Hotel selection is required.")
    @Positive(message = "Hotel ID must be a positive number.")
    private Long hotelId;

    @NotNull(message = "Room selection is required.")
    @Positive(message = "Room ID must be a positive number.")
    private Long roomId;

    @NotNull(message = "Check-in date is required.")
    private LocalDate checkIn;

    @NotNull(message = "Check-out date is required.")
    private LocalDate checkOut;

    @NotNull(message = "Number of rooms is required.")
    @Positive(message = "At least 1 room must be booked.")
    @Max(value = 10, message = "Cannot book more than 10 rooms in a single reservation.")
    private Integer numberOfRooms = 1;

    public BookingRequestDto() {
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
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

    public Long getRoomId() {
        return roomId;
    }

    public void setRoomId(Long roomId) {
        this.roomId = roomId;
    }

    public LocalDate getCheckIn() {
        return checkIn;
    }

    public void setCheckIn(LocalDate checkIn) {
        this.checkIn = checkIn;
    }

    public LocalDate getCheckOut() {
        return checkOut;
    }

    public void setCheckOut(LocalDate checkOut) {
        this.checkOut = checkOut;
    }

    public Integer getNumberOfRooms() {
        return numberOfRooms;
    }

    public void setNumberOfRooms(Integer numberOfRooms) {
        this.numberOfRooms = numberOfRooms;
    }
}
