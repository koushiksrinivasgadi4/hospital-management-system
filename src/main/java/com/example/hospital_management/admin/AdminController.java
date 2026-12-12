
package com.example.hospital_management.admin;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.example.hospital_management.doctor.Doctor;
import com.example.hospital_management.doctor.DoctorRepository;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final DoctorRepository doctorRepository;

    public AdminController(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            DoctorRepository doctorRepository) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.doctorRepository = doctorRepository;
    }

    // CREATE DOCTOR OR RECEPTIONIST ACCOUNT
    @PostMapping
    public ResponseEntity<?> createUser(
            @RequestBody Map<String, String> request) {

        String username = request.get("username");
        String password = request.get("password");
        String role = request.get("role");

        if (username == null || password == null || role == null
                || username.isBlank()
                || password.isBlank()
                || role.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "All fields are required"));
        }

        username = username.trim();
        role = role.trim().toUpperCase();

        if (!role.equals("DOCTOR") && !role.equals("RECEPTIONIST")) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Only DOCTOR and RECEPTIONIST accounts can be created"));
        }

        if (password.length() < 8) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Password must contain at least 8 characters"));
        }

        if (adminRepository.existsByUsername(username)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("message", "Username already exists"));
        }

        Admin user = new Admin(
                username,
                passwordEncoder.encode(password),
                role
        );

        adminRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "User account created successfully",
                        "username", username,
                        "role", role
                ));
    }

    // VIEW ALL USERS WITHOUT PASSWORDS
    @GetMapping
    public ResponseEntity<?> getAllUsers() {

        List<Map<String, Object>> users =
                adminRepository.findAll()
                        .stream()
                        .map(user -> {
                            Map<String, Object> result =
                                    new java.util.HashMap<>();

                            result.put("id", user.getId());
                            result.put("username", user.getUsername());
                            result.put("role", user.getRole());
                            result.put("doctorId",
                                    user.getDoctor() == null
                                            ? null
                                            : user.getDoctor().getId());

                            return result;
                        })
                        .toList();

        return ResponseEntity.ok(users);
    }

    // RESET STAFF PASSWORD
    @PutMapping("/{id}/password")
    public ResponseEntity<?> resetPassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        String newPassword = request.get("password");

        if (newPassword == null || newPassword.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "New password is required"));
        }

        if (newPassword.length() < 8) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Password must contain at least 8 characters"));
        }

        Admin user = adminRepository.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "User account not found"));
        }

        if (!"DOCTOR".equalsIgnoreCase(user.getRole())
                && !"RECEPTIONIST".equalsIgnoreCase(user.getRole())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "Only Doctor and Receptionist passwords can be reset"));
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        adminRepository.save(user);

        return ResponseEntity.ok(
                Map.of("message", "Password reset successfully"));
    }

    // LINK A DOCTOR LOGIN TO AN EXISTING DOCTOR PROFILE
    @PutMapping("/{id}/doctor/{doctorId}")
    public ResponseEntity<?> linkDoctor(
            @PathVariable Long id,
            @PathVariable Long doctorId) {

        Admin user = adminRepository.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "User account not found"));
        }

        if (!"DOCTOR".equalsIgnoreCase(user.getRole())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Only DOCTOR accounts can be linked"));
        }

        Doctor doctor = doctorRepository.findById(doctorId).orElse(null);

        if (doctor == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "Doctor profile not found"));
        }

        boolean alreadyLinked = adminRepository.findAll()
                .stream()
                .anyMatch(existing ->
                        !existing.getId().equals(id)
                        && existing.getDoctor() != null
                        && existing.getDoctor().getId().equals(doctorId));

        if (alreadyLinked) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("message", "This doctor profile is already linked to another account"));
        }

        user.setDoctor(doctor);
        adminRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Doctor account linked successfully",
                        "username", user.getUsername(),
                        "doctorId", doctor.getId(),
                        "doctorName", doctor.getName()
                ));
    }

    // EDIT STAFF USERNAME AND ROLE
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        String username = request.get("username");
        String role = request.get("role");

        if (username == null || role == null
                || username.isBlank() || role.isBlank()) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Username and role are required"));
        }

        username = username.trim();
        role = role.trim().toUpperCase();

        if (!role.equals("DOCTOR") && !role.equals("RECEPTIONIST")) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Only DOCTOR and RECEPTIONIST roles are allowed"));
        }

        Admin user = adminRepository.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "User account not found"));
        }

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "ADMIN accounts cannot be edited"));
        }

        if (!"DOCTOR".equalsIgnoreCase(user.getRole())
                && !"RECEPTIONIST".equalsIgnoreCase(user.getRole())) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid staff account role"));
        }

        Admin existingUser = adminRepository.findByUsername(username)
                .orElse(null);

        if (existingUser != null && !existingUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("message", "Username already exists"));
        }

        user.setUsername(username);
        user.setRole(role);

        adminRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "message", "Staff account updated successfully",
                        "id", user.getId(),
                        "username", user.getUsername(),
                        "role", user.getRole()
                ));
    }

    // DELETE DOCTOR OR RECEPTIONIST ACCOUNT
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            Authentication authentication) {

        Admin user = adminRepository.findById(id).orElse(null);

        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "User account not found"));
        }

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "ADMIN accounts cannot be deleted"));
        }

        if (authentication != null
                && user.getUsername().equals(authentication.getName())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "You cannot delete your own account"));
        }

        if (!"DOCTOR".equalsIgnoreCase(user.getRole())
                && !"RECEPTIONIST".equalsIgnoreCase(user.getRole())) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Invalid staff account role"));
        }

        adminRepository.delete(user);

        return ResponseEntity.ok(
                Map.of("message", "Staff account deleted successfully"));
    }
}
