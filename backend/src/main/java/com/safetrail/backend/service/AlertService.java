package com.safetrail.backend.service;

import com.safetrail.backend.model.Alert;
import com.safetrail.backend.dto.CreateInfoAlertRequest;
import com.safetrail.backend.repository.AlertRepository;
import com.safetrail.backend.repository.TouristRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AlertService {

    @Autowired
    private AlertRepository repository;

    @Autowired
    private TouristRepository touristRepository;

    @Autowired
    private BlockchainService blockchainService;

    // ✅ Get all alerts
    public List<Alert> getAllAlerts() {
        return repository.findAll();
    }

    // ✅ Get alerts by tourist
    public List<Alert> getAlertsByTourist(Long touristId) {
        return repository.findAll()
                .stream()
                .filter(a -> a.getTouristId().equals(touristId))
                .toList();
    }

    public Alert createInfoAlert(CreateInfoAlertRequest request) {
        if (!touristRepository.existsById(request.getTouristId())) {
            throw new IllegalArgumentException("Tourist not found");
        }

        Alert alert = repository.save(Alert.builder()
                .touristId(request.getTouristId())
                .type("INFO")
                .message(request.getMessage().trim())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .timestamp(LocalDateTime.now())
                .build());

        blockchainService.addBlock("Information alert created for tourist ID: " + request.getTouristId());
        return alert;
    }
}