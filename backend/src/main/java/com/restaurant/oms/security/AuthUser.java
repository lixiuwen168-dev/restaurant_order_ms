package com.restaurant.oms.security;

import com.restaurant.oms.domain.Role;

/** Authenticated principal rebuilt from the JWT on every request (no DB hit). */
public record AuthUser(Long id, String email, Role role) {}
