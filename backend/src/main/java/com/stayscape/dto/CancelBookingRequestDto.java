package com.stayscape.dto;

import jakarta.validation.constraints.Email;

public class CancelBookingRequestDto {

    @Email(message = "Please provide a valid email address.")
    private String email;

    public CancelBookingRequestDto() {
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
