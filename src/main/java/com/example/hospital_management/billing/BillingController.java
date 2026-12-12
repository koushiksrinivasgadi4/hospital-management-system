
package com.example.hospital_management.billing;

import com.example.hospital_management.patient.Patient;
import com.example.hospital_management.patient.PatientRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/billing")
@CrossOrigin(origins = "*")
public class BillingController {

    private final BillingRepository billingRepository;
    private final PatientRepository patientRepository;

    public BillingController(
            BillingRepository billingRepository,
            PatientRepository patientRepository) {
        this.billingRepository = billingRepository;
        this.patientRepository = patientRepository;
    }

    // Generate bill
    @PostMapping
    public Billing generateBill(@RequestBody Billing billing) {

        Patient patient = patientRepository.findById(
                billing.getPatient().getId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        billing.setPatient(patient);

        double total = billing.getConsultationFee()
                + billing.getMedicineCharges();

        billing.setTotalAmount(total);

        return billingRepository.save(billing);
    }

    // Get all bills
    @GetMapping
    public List<Billing> getAllBills() {
        return billingRepository.findAll();
    }

    // Get bill by ID
    @GetMapping("/{id}")
    public Billing getBillById(@PathVariable Long id) {
        return billingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));
    }

    // Delete bill
    @DeleteMapping("/{id}")
    public String deleteBill(@PathVariable Long id) {
        billingRepository.deleteById(id);
        return "Bill deleted successfully";
    }
    @PutMapping("/{id}")
    public Billing updateBill(
            @PathVariable Long id,
            @RequestBody Billing billing) {

        Billing existing = billingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));

        existing.setConsultationFee(billing.getConsultationFee());
        existing.setMedicineCharges(billing.getMedicineCharges());
        existing.setTotalAmount(
                billing.getConsultationFee() + billing.getMedicineCharges());
        existing.setBillingDate(billing.getBillingDate());
        existing.setPaymentStatus(billing.getPaymentStatus());

        return billingRepository.save(existing);
    }
}
