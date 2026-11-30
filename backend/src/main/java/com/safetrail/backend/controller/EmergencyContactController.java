package com.safetrail.backend.controller;

import com.safetrail.backend.model.EmergencyContact;
import com.safetrail.backend.service.EmergencyContactService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contacts")
public class EmergencyContactController {

    @Autowired
    private EmergencyContactService service;

    // ✅ Add contact
    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0.touristId)")
    public EmergencyContact addContact(@RequestBody EmergencyContact contact) {
        return service.addContact(contact);
    }

    // ✅ Get contacts for tourist
    @GetMapping("/{touristId}")
    @PreAuthorize("hasRole('ADMIN') or @touristAccess.canAccess(authentication, #p0)")
    public List<EmergencyContact> getContacts(@PathVariable Long touristId) {
        return service.getContacts(touristId);
    }
}