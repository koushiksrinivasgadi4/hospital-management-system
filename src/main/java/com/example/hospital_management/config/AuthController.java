
package com.example.hospital_management.config;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.hospital_management.admin.Admin;
import com.example.hospital_management.admin.AdminRepository;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            AuthenticationManager authenticationManager,
            SecurityContextRepository securityContextRepository,
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {

        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private String getUserRole(Authentication authentication) {
        return authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .filter(role -> role.startsWith("ROLE_"))
                .map(role -> role.substring(5))
                .findFirst()
                .orElse("USER");
    }

    // ADMIN / DOCTOR / RECEPTIONIST LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> credentials,
            HttpServletRequest request,
            HttpServletResponse response) {

        String username = credentials.get("username");
        String password = credentials.get("password");

        if (username == null || password == null
                || username.isBlank() || password.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "Username and password are required"));
        }

        try {
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    username, password));

            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);

            securityContextRepository.saveContext(
                    context, request, response);

            return ResponseEntity.ok(Map.of(
                    "message", "Login successful",
                    "username", authentication.getName(),
                    "role", getUserRole(authentication)
            ));

        } catch (Exception exception) {

            SecurityContextHolder.clearContext();

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                            "message",
                            "Invalid username or password"));
        }
    }

    // CHECK CURRENT SESSION
    @GetMapping("/me")
    public ResponseEntity<?> currentUser(
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Not logged in"));
        }

        return ResponseEntity.ok(Map.of(
                "username", authentication.getName(),
                "role", getUserRole(authentication)
        ));
    }

    // CHANGE PASSWORD
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody Map<String, String> passwords,
            Authentication authentication,
            HttpServletRequest request,
            HttpServletResponse response) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please log in first"));
        }

        String currentPassword = passwords.get("currentPassword");
        String newPassword = passwords.get("newPassword");

        if (currentPassword == null || newPassword == null
                || currentPassword.isBlank()
                || newPassword.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Both passwords are required"));
        }

        if (newPassword.length() < 8) {
            return ResponseEntity.badRequest().body(
                    Map.of("message",
                            "New password must contain at least 8 characters"));
        }

        try {
            Admin admin = adminRepository
                    .findByUsername(authentication.getName())
                    .orElse(null);

            if (admin == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message",
                                "User account not found"));
            }

            if (!passwordEncoder.matches(
                    currentPassword, admin.getPassword())) {

                return ResponseEntity.badRequest().body(
                        Map.of("message",
                                "Current password is incorrect"));
            }

            admin.setPassword(passwordEncoder.encode(newPassword));
            adminRepository.saveAndFlush(admin);

            Admin savedAdmin = adminRepository
                    .findByUsername(admin.getUsername())
                    .orElseThrow();

            boolean savedCorrectly = passwordEncoder.matches(
                    newPassword, savedAdmin.getPassword());

            if (!savedCorrectly) {
                return ResponseEntity.status(
                        HttpStatus.INTERNAL_SERVER_ERROR
                ).body(Map.of(
                        "message",
                        "Password could not be verified after saving"));
            }

            Authentication updatedAuthentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    admin.getUsername(), newPassword));

            SecurityContext context =
                    SecurityContextHolder.createEmptyContext();

            context.setAuthentication(updatedAuthentication);
            SecurityContextHolder.setContext(context);

            securityContextRepository.saveContext(
                    context, request, response);

            return ResponseEntity.ok(Map.of(
                    "message", "Password changed successfully"));

        } catch (Exception exception) {

            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR
            ).body(Map.of(
                    "message", "Unable to change password"));
        }
    }

    // LOGOUT
    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            HttpServletRequest request,
            HttpServletResponse response) {

        SecurityContextHolder.clearContext();

        HttpSession session = request.getSession(false);

        if (session != null) {
            session.invalidate();
        }

        return ResponseEntity.ok(Map.of(
                "message", "Logout successful"));
    }
}
