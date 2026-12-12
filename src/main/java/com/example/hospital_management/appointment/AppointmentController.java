
package com.example.hospital_management.appointment;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import com.example.hospital_management.admin.Admin;
import com.example.hospital_management.admin.AdminRepository;
import com.example.hospital_management.doctor.Doctor;
import com.example.hospital_management.doctor.DoctorRepository;
import com.example.hospital_management.patient.Patient;
import com.example.hospital_management.patient.PatientRepository;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AdminRepository adminRepository;

    public AppointmentController(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository,
            AdminRepository adminRepository) {

        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.adminRepository = adminRepository;
    }

    // CHECK USER ROLE
    private boolean hasRole(Authentication authentication, String role) {

        return authentication != null
                && authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority -> authority.equals("ROLE_" + role));
    }

    // GET ALL APPOINTMENTS
    // ADMIN AND RECEPTIONIST: ALL APPOINTMENTS
    // DOCTOR: ONLY THEIR OWN APPOINTMENTS
    @GetMapping
    public ResponseEntity<?> getAllAppointments(
            Authentication authentication) {

        if (hasRole(authentication, "ADMIN")
                || hasRole(authentication, "RECEPTIONIST")) {

            return ResponseEntity.ok(appointmentRepository.findAll());
        }

        if (hasRole(authentication, "DOCTOR")) {

            Admin user = adminRepository
                    .findByUsername(authentication.getName())
                    .orElse(null);

            if (user == null || user.getDoctor() == null) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                        Map.of("message", "Your login account is not linked to a doctor profile"));
            }

            Long doctorId = user.getDoctor().getId();

            return ResponseEntity.ok(
                    appointmentRepository.findByDoctorId(doctorId));
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                Map.of("message", "Access denied"));
    }

    // BOOK APPOINTMENT
    // ADMIN AND RECEPTIONIST ONLY
    @PostMapping
    public ResponseEntity<?> bookAppointment(
            @RequestBody Appointment appointment,
            Authentication authentication) {

        if (!hasRole(authentication, "ADMIN")
                && !hasRole(authentication, "RECEPTIONIST")) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "You cannot book appointments"));
        }

        if (appointment.getPatient() == null
                || appointment.getPatient().getId() == null
                || appointment.getDoctor() == null
                || appointment.getDoctor().getId() == null) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Patient and doctor are required"));
        }

        Patient patient = patientRepository.findById(
                appointment.getPatient().getId()).orElse(null);

        Doctor doctor = doctorRepository.findById(
                appointment.getDoctor().getId()).orElse(null);

        if (patient == null || doctor == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Patient or doctor not found"));
        }

        appointment.setPatient(patient);
        appointment.setDoctor(doctor);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                appointmentRepository.save(appointment));
    }

    // GET APPOINTMENT BY ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointmentById(
            @PathVariable Long id,
            Authentication authentication) {

        Appointment appointment = appointmentRepository
                .findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "Appointment not found"));
        }

        if (hasRole(authentication, "ADMIN")
                || hasRole(authentication, "RECEPTIONIST")) {

            return ResponseEntity.ok(appointment);
        }

        if (hasRole(authentication, "DOCTOR")) {

            Admin user = adminRepository
                    .findByUsername(authentication.getName())
                    .orElse(null);

            if (user == null || user.getDoctor() == null
                    || appointment.getDoctor() == null
                    || !appointment.getDoctor().getId()
                            .equals(user.getDoctor().getId())) {

                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                        Map.of("message", "You cannot view this appointment"));
            }

            return ResponseEntity.ok(appointment);
        }

        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                Map.of("message", "Access denied"));
    }

    // DOCTOR UPDATES ONLY APPOINTMENT STATUS
    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        String status = request.get("status");

        if (status == null || status.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Appointment status is required"));
        }

        Appointment appointment = appointmentRepository
                .findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "Appointment not found"));
        }

        if (hasRole(authentication, "DOCTOR")) {

            Admin user = adminRepository
                    .findByUsername(authentication.getName())
                    .orElse(null);

            if (user == null || user.getDoctor() == null
                    || appointment.getDoctor() == null
                    || !appointment.getDoctor().getId()
                            .equals(user.getDoctor().getId())) {

                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                        Map.of("message", "You cannot update this appointment"));
            }

        } else if (!hasRole(authentication, "ADMIN")
                && !hasRole(authentication, "RECEPTIONIST")) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "Access denied"));
        }

        appointment.setStatus(status.trim());

        return ResponseEntity.ok(appointmentRepository.save(appointment));
    }

    // DELETE APPOINTMENT
    // ADMIN AND RECEPTIONIST ONLY
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        if (!hasRole(authentication, "ADMIN")
                && !hasRole(authentication, "RECEPTIONIST")) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "You cannot delete appointments"));
        }

        Appointment appointment = appointmentRepository
                .findById(id).orElse(null);

        if (appointment == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "Appointment not found"));
        }

        appointmentRepository.delete(appointment);

        return ResponseEntity.ok(
                Map.of("message", "Appointment cancelled successfully"));
    }

    // EDIT APPOINTMENT
    // ADMIN AND RECEPTIONIST ONLY
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment appointment,
            Authentication authentication) {

        if (!hasRole(authentication, "ADMIN")
                && !hasRole(authentication, "RECEPTIONIST")) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                    Map.of("message", "You cannot edit appointments"));
        }

        Appointment existing = appointmentRepository
                .findById(id).orElse(null);

        if (existing == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("message", "Appointment not found"));
        }

        if (appointment.getPatient() == null
                || appointment.getPatient().getId() == null
                || appointment.getDoctor() == null
                || appointment.getDoctor().getId() == null) {

            return ResponseEntity.badRequest().body(
                    Map.of("message", "Patient and doctor are required"));
        }

        Patient patient = patientRepository.findById(
                appointment.getPatient().getId()).orElse(null);

        Doctor doctor = doctorRepository.findById(
                appointment.getDoctor().getId()).orElse(null);

        if (patient == null || doctor == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Patient or doctor not found"));
        }

        existing.setPatient(patient);
        existing.setDoctor(doctor);
        existing.setAppointmentDateTime(
                appointment.getAppointmentDateTime());
        existing.setStatus(appointment.getStatus());

        return ResponseEntity.ok(
                appointmentRepository.save(existing));
    }
}
