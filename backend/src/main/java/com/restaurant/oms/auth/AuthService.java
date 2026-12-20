package com.restaurant.oms.auth;

import com.restaurant.oms.auth.AuthDtos.*;
import com.restaurant.oms.common.ApiException;
import com.restaurant.oms.domain.*;
import com.restaurant.oms.repo.UserRepository;
import com.restaurant.oms.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    /** Public sign-up always creates a CUSTOMER. Staff accounts are created by Admin/Manager only. */
    public AuthResponse register(RegisterRequest r) {
        if (users.existsByEmailIgnoreCase(r.email()))
            throw ApiException.conflict("Email is already registered");
        User u = new User();
        u.setName(r.name().trim());
        u.setEmail(r.email().trim().toLowerCase());
        u.setPasswordHash(encoder.encode(r.password()));
        u.setRole(Role.CUSTOMER);
        return toResponse(users.save(u));
    }

    public AuthResponse login(LoginRequest r) {
        User u = users.findByEmailIgnoreCase(r.email().trim())
                .filter(User::isActive)
                .filter(x -> encoder.matches(r.password(), x.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return toResponse(u);
    }

    private AuthResponse toResponse(User u) {
        return new AuthResponse(jwt.generate(u), jwt.expiresInSeconds(), u.getId(), u.getName(), u.getEmail(), u.getRole());
    }
}
