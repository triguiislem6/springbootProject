package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Inscription;
import com.trainingcenter.training_center_management.repository.InscriptionRepository;
import com.trainingcenter.training_center_management.repository.EtudiantRepository;
import com.trainingcenter.training_center_management.repository.SessionPedagogiqueRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/inscriptions")
@CrossOrigin(origins = "*")
public class InscriptionController {

    @Autowired
    private InscriptionRepository inscriptionRepository;

    @Autowired
    private EtudiantRepository etudiantRepository;

    @Autowired
    private SessionPedagogiqueRepository sessionRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public List<Inscription> getAllInscriptions() {
        return inscriptionRepository.findAll();
    }

    @GetMapping("/paginated")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public Page<Inscription> getInscriptionsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return inscriptionRepository.findAll(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<Inscription> getInscriptionById(@PathVariable Long id) {
        return inscriptionRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> createInscription(@RequestBody InscriptionRequest request) {
        try {
            // Validate student and session exist
            var etudiant = etudiantRepository.findById(request.getEtudiantId())
                    .orElseThrow(() -> new RuntimeException("Étudiant non trouvé"));

            var session = sessionRepository.findById(request.getSessionPedagogiqueId())
                    .orElseThrow(() -> new RuntimeException("Session non trouvée"));

            // Check for duplicate enrollment
            List<Inscription> existingInscriptions = inscriptionRepository.findAll().stream()
                    .filter(i -> i.getEtudiant() != null && i.getSession() != null)
                    .filter(i -> i.getEtudiant().getId().equals(request.getEtudiantId()))
                    .filter(i -> i.getSession().getId().equals(request.getSessionPedagogiqueId()))
                    .toList();

            if (!existingInscriptions.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("L'étudiant est déjà inscrit à cette session");
            }

            // Check session capacity
            long currentEnrollments = inscriptionRepository.findAll().stream()
                    .filter(i -> i.getSession() != null)
                    .filter(i -> i.getSession().getId().equals(request.getSessionPedagogiqueId()))
                    .count();

            if (session.getCapaciteMax() != null && currentEnrollments >= session.getCapaciteMax()) {
                return ResponseEntity.badRequest()
                        .body("La session a atteint sa capacité maximale (" + session.getCapaciteMax() + " étudiants)");
            }

            Inscription inscription = new Inscription();
            inscription.setEtudiant(etudiant);
            inscription.setSession(session);
            inscription.setDateInscription(
                    request.getDateInscription() != null ? request.getDateInscription() : LocalDate.now());
            inscription.setStatut(request.getStatut() != null ? request.getStatut() : "EN_COURS");

            Inscription savedInscription = inscriptionRepository.save(inscription);
            return ResponseEntity.ok(savedInscription);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur lors de la création de l'inscription: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> updateInscription(@PathVariable Long id, @RequestBody InscriptionRequest request) {
        return inscriptionRepository.findById(id)
                .map(inscription -> {
                    inscription.setDateInscription(request.getDateInscription());
                    inscription.setStatut(request.getStatut());

                    if (request.getEtudiantId() != null) {
                        etudiantRepository.findById(request.getEtudiantId())
                                .ifPresent(inscription::setEtudiant);
                    }

                    if (request.getSessionPedagogiqueId() != null) {
                        sessionRepository.findById(request.getSessionPedagogiqueId())
                                .ifPresent(inscription::setSession);
                    }

                    return ResponseEntity.ok(inscriptionRepository.save(inscription));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<Void> deleteInscription(@PathVariable Long id) {
        return inscriptionRepository.findById(id)
                .map(inscription -> {
                    inscriptionRepository.delete(inscription);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Inner class for request
    public static class InscriptionRequest {
        private Long etudiantId;
        private Long sessionPedagogiqueId;
        private LocalDate dateInscription;
        private String statut;

        public Long getEtudiantId() {
            return etudiantId;
        }

        public void setEtudiantId(Long etudiantId) {
            this.etudiantId = etudiantId;
        }

        public Long getSessionPedagogiqueId() {
            return sessionPedagogiqueId;
        }

        public void setSessionPedagogiqueId(Long sessionPedagogiqueId) {
            this.sessionPedagogiqueId = sessionPedagogiqueId;
        }

        public LocalDate getDateInscription() {
            return dateInscription;
        }

        public void setDateInscription(LocalDate dateInscription) {
            this.dateInscription = dateInscription;
        }

        public String getStatut() {
            return statut;
        }

        public void setStatut(String statut) {
            this.statut = statut;
        }
    }
}
