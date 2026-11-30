package com.safetrail.backend.controller;

import com.safetrail.backend.dto.TouristRequest;
import com.safetrail.backend.model.Tourist;
import com.safetrail.backend.service.TouristService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tourists")
public class TouristController {

    @Autowired
    private TouristService service;

    // ✅ REGISTER
    @PostMapping("/register")
    @PreAuthorize("hasRole('ADMIN')")
    public Tourist register(@Valid @RequestBody TouristRequest request) {
        return service.register(request);
    }

    // ✅ GET ALL
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Tourist> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0)")
    public ResponseEntity<Tourist> getById(@PathVariable Long id) {
        return service.getById(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // 🚨 PANIC
    @PostMapping("/panic/{id}")
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0)")
    public String panic(
            @PathVariable Long id,
            @RequestParam Double lat,
            @RequestParam Double lng) {

        return service.triggerPanic(id, lat, lng);
    }

    // 📍 LOCATION UPDATE
    @PostMapping("/location/{id}")
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0)")
    public String updateLocation(
            @PathVariable Long id,
            @RequestParam Double lat,
            @RequestParam Double lng) {

        return service.updateLocation(id, lat, lng);
    }
}