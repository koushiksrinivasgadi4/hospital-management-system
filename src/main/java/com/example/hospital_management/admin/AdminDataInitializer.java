
package com.example.hospital_management.admin;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminDataInitializer {

    @Bean
    public CommandLineRunner initializeAdmin(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (!adminRepository.existsByUsername("admin")) {

                Admin admin = new Admin(
                        "admin",
                        passwordEncoder.encode("Admin@123"),
                        "ADMIN"
                );

                adminRepository.save(admin);

                System.out.println(
                        "Default admin account created successfully."
                );
            }
        };
    }
}
