package com.safetrail.backend.controller;

import com.safetrail.backend.model.TripPlan;
import com.safetrail.backend.service.TripPlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripPlanController {

    @Autowired
    private TripPlanService service;

    // ✅ Create Trip
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0.touristId)")
    public TripPlan createTrip(@RequestBody TripPlan trip) {
        return service.createTrip(trip);
    }

    // ✅ Get ALL trips (admin view)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<TripPlan> getAllTrips() {
        return service.getAllTrips();
    }

    // ✅ Get Trips by Tourist
    @GetMapping("/{touristId}")
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0)")
    public List<TripPlan> getTrips(@PathVariable Long touristId) {
        return service.getTrips(touristId);
    }
}
