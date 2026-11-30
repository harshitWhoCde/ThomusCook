package com.stayscape.controller;

import com.stayscape.dto.FavouriteRequestDto;
import com.stayscape.dto.FavouriteResponseDto;
import com.stayscape.service.FavouriteService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST endpoints for saving, viewing, and removing customer favourites
 * (hotels and Smart Stay nearby places).
 */
@RestController
@RequestMapping("/api/favourites")
@Validated
public class FavouriteController {

    private final FavouriteService favouriteService;

    public FavouriteController(FavouriteService favouriteService) {
        this.favouriteService = favouriteService;
    }

    @GetMapping
    public ResponseEntity<List<FavouriteResponseDto>> getFavourites(
            @RequestParam @NotBlank(message = "Email is required.") @Email(message = "Invalid email format.") String email) {
        return ResponseEntity.ok(favouriteService.getFavouritesByEmail(email));
    }

    @PostMapping
    public ResponseEntity<FavouriteResponseDto> addFavourite(@Valid @RequestBody FavouriteRequestDto request) {
        FavouriteResponseDto created = favouriteService.addFavourite(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> removeFavourite(
            @PathVariable Long id,
            @RequestParam(required = false) String email) {
        favouriteService.removeFavourite(id, email);
        return ResponseEntity.noContent().build();
    }
}
