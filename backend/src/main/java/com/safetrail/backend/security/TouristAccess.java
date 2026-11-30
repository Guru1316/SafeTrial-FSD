package com.safetrail.backend.security;

import com.safetrail.backend.model.User;
import com.safetrail.backend.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.util.Objects;

@Component("touristAccess")
public class TouristAccess {

    private final UserRepository userRepository;

    public TouristAccess(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public boolean canAccess(Authentication authentication, Long touristId) {
        if (authentication == null || !authentication.isAuthenticated() || touristId == null) {
            return false;
        }

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        if (isAdmin) {
            return true;
        }

        return userRepository.findByUsername(authentication.getName())
                .map(User::getTouristId)
                .filter(ownedId -> Objects.equals(ownedId, touristId))
                .isPresent();
    }
}
