package com.restaurant.oms.config;

import com.restaurant.oms.domain.*;
import com.restaurant.oms.repo.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/** Creates demo staff accounts for development. Disable with SEED_DEMO_USERS=false in production. */
@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner seedUsers(UserRepository users, PasswordEncoder enc,
                                @Value("${app.seed-demo-users}") boolean enabled,
                                @Value("${app.demo-password}") String password) {
        return args -> {
            if (!enabled) return;
            seed(users, enc, password, "Admin", "admin@restaurant.com", Role.ADMIN);
            seed(users, enc, password, "Manager", "manager@restaurant.com", Role.MANAGER);
            seed(users, enc, password, "Waiter", "waiter@restaurant.com", Role.WAITER);
            seed(users, enc, password, "Kitchen", "kitchen@restaurant.com", Role.KITCHEN);
        };
    }

    private void seed(UserRepository users, PasswordEncoder enc, String pw, String name, String email, Role role) {
        if (users.existsByEmailIgnoreCase(email)) return;
        User u = new User();
        u.setName(name); u.setEmail(email); u.setRole(role); u.setPasswordHash(enc.encode(pw));
        users.save(u);
    }
}
