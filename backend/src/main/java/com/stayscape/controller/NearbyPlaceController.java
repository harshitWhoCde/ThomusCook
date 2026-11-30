package com.stayscape.controller;

import com.stayscape.dto.NearbyPlaceDto;
import com.stayscape.entity.PlaceCategory;
import com.stayscape.service.SmartStayService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST endpoints for the Smart Stay Companion destination discovery feature.
 */
@RestController
@RequestMapping("/api/hotels/{hotelId}/nearby-places")
public class NearbyPlaceController {

    private final SmartStayService smartStayService;

    public NearbyPlaceController(SmartStayService smartStayService) {
        this.smartStayService = smartStayService;
    }

    @GetMapping
    public ResponseEntity<List<NearbyPlaceDto>> getNearbyPlaces(
            @PathVariable Long hotelId,
            @RequestParam(required = false) PlaceCategory category) {
        return ResponseEntity.ok(smartStayService.getNearbyPlaces(hotelId, category));
    }
}
