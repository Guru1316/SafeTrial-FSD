package com.safetrail.backend.controller;

import com.safetrail.backend.model.Alert;
import com.safetrail.backend.dto.CreateInfoAlertRequest;
import com.safetrail.backend.service.AlertService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    @Autowired
    private AlertService service;

    // ✅ Get all alerts (for dashboard)
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Alert> getAllAlerts() {
        return service.getAllAlerts();
    }

    // ✅ Get alerts for specific tourist
    @GetMapping("/{touristId}")
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0)")
    public List<Alert> getAlertsByTourist(@PathVariable Long touristId) {
        return service.getAlertsByTourist(touristId);
    }

    @PostMapping("/info")
    @PreAuthorize("hasRole('ADMIN')")
    public Alert createInfoAlert(@Valid @RequestBody CreateInfoAlertRequest request) {
        return service.createInfoAlert(request);
    }
}