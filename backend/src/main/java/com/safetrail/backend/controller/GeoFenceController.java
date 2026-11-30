package com.safetrail.backend.controller;

import com.safetrail.backend.model.GeoFenceZone;
import com.safetrail.backend.repository.GeoFenceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/geofence")
public class GeoFenceController {

    @Autowired
    private GeoFenceRepository repository;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public GeoFenceZone createZone(@RequestBody GeoFenceZone zone) {
        return repository.save(zone);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<GeoFenceZone> getAllZones() {
        return repository.findAll();
    }
}