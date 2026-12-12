
package com.example.hospital_management.patient;

import com.example.hospital_management.admin.Admin;
import com.example.hospital_management.admin.AdminRepository;
import com.example.hospital_management.appointment.AppointmentRepository;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final AdminRepository adminRepository;

    public PatientController(
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            AdminRepository adminRepository) {

        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.adminRepository = adminRepository;
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_" + role));
    }

    private void requireRole(Authentication authentication, String... roles) {

        for (String role : roles) {
            if (hasRole(authentication, role)) {
                return;
            }
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "You do not have permission");
    }

    // Get all patients according to role
    @GetMapping
    public List<Patient> getAllPatients(Authentication authentication) {

        if (hasRole(authentication, "ADMIN")
                || hasRole(authentication, "RECEPTIONIST")) {

            return patientRepository.findAll();
        }

        if (hasRole(authentication, "DOCTOR")) {

            Admin doctorAccount = adminRepository
                    .findByUsername(authentication.getName())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.FORBIDDEN, "Doctor account not found"));

            if (doctorAccount.getDoctor() == null) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Doctor account is not linked");
            }

            Long doctorId = doctorAccount.getDoctor().getId();

            return appointmentRepository
                    .findDistinctPatientsByDoctorId(doctorId);
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Access denied");
    }

    // Add a patient: ADMIN and RECEPTIONIST only
    @PostMapping
    public Patient addPatient(
            @RequestBody Patient patient,
            Authentication authentication) {

        requireRole(authentication, "ADMIN", "RECEPTIONIST");

        return patientRepository.save(patient);
    }

    // Get patient by ID according to role
    @GetMapping("/{id}")
    public Patient getPatientById(
            @PathVariable Long id,
            Authentication authentication) {

        if (hasRole(authentication, "ADMIN")
                || hasRole(authentication, "RECEPTIONIST")) {

            return patientRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Patient not found"));
        }

        if (hasRole(authentication, "DOCTOR")) {

            Admin doctorAccount = adminRepository
                    .findByUsername(authentication.getName())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.FORBIDDEN, "Doctor account not found"));

            if (doctorAccount.getDoctor() == null) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Doctor account is not linked");
            }

            Long doctorId = doctorAccount.getDoctor().getId();

            return appointmentRepository
                    .findDistinctPatientsByDoctorId(doctorId)
                    .stream()
                    .filter(patient -> patient.getId().equals(id))
                    .findFirst()
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Patient not found"));
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Access denied");
    }

    // Update patient: ADMIN and RECEPTIONIST only
    @PutMapping("/{id}")
    public Patient updatePatient(
            @PathVariable Long id,
            @RequestBody Patient patient,
            Authentication authentication) {

        requireRole(authentication, "ADMIN", "RECEPTIONIST");

        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Patient not found"));

        existingPatient.setName(patient.getName());
        existingPatient.setAge(patient.getAge());
        existingPatient.setGender(patient.getGender());
        existingPatient.setPhone(patient.getPhone());
        existingPatient.setAddress(patient.getAddress());

        return patientRepository.save(existingPatient);
    }

    // Delete patient: ADMIN only
    @DeleteMapping("/{id}")
    public String deletePatient(
            @PathVariable Long id,
            Authentication authentication) {

        requireRole(authentication, "ADMIN");

        if (!patientRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Patient not found");
        }

        patientRepository.deleteById(id);

        return "Patient deleted successfully";
    }
}
