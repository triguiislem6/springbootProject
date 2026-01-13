package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.SessionPedagogique;
import com.trainingcenter.training_center_management.entity.Formateur;
import com.trainingcenter.training_center_management.repository.SessionPedagogiqueRepository;
import com.trainingcenter.training_center_management.repository.CoursRepository;
import com.trainingcenter.training_center_management.repository.FormateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@CrossOrigin(origins = "*")
public class SessionPedagogiqueController {

    @Autowired
    private SessionPedagogiqueRepository sessionRepository;

    @Autowired
    private CoursRepository coursRepository;

    @Autowired
    private FormateurRepository formateurRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public List<SessionPedagogique> getAllSessions() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        // FORMATEUR sees only their sessions
        if (authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FORMATEUR"))) {
            return formateurRepository.findByEmail(email)
                    .map(formateur -> sessionRepository.findByFormateur(formateur))
                    .orElse(List.of());
        }

        // ADMINISTRATEUR and ETUDIANT see all sessions
        return sessionRepository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<SessionPedagogique> getSessionById(@PathVariable Long id) {
        return sessionRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> createSession(@RequestBody SessionRequest request) {
        try {
            SessionPedagogique session = new SessionPedagogique();
            session.setLibelle(request.getLibelle());
            session.setDateDebut(request.getDateDebut());
            session.setDateFin(request.getDateFin());
            session.setCapaciteMax(request.getCapaciteMax());
            session.setStatut(request.getStatut() != null ? request.getStatut() : "PLANIFIEE");

            if (request.getCoursId() != null) {
                coursRepository.findById(request.getCoursId())
                        .ifPresent(session::setCours);
            }

            if (request.getFormateurId() != null) {
                formateurRepository.findById(request.getFormateurId())
                        .ifPresent(session::setFormateur);
            }

            SessionPedagogique savedSession = sessionRepository.save(session);
            return ResponseEntity.ok(savedSession);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating session: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> updateSession(@PathVariable Long id, @RequestBody SessionRequest request) {
        return sessionRepository.findById(id)
                .map(session -> {
                    session.setLibelle(request.getLibelle());
                    session.setDateDebut(request.getDateDebut());
                    session.setDateFin(request.getDateFin());
                    session.setCapaciteMax(request.getCapaciteMax());
                    session.setStatut(request.getStatut());

                    if (request.getCoursId() != null) {
                        coursRepository.findById(request.getCoursId())
                                .ifPresent(session::setCours);
                    }

                    if (request.getFormateurId() != null) {
                        formateurRepository.findById(request.getFormateurId())
                                .ifPresent(session::setFormateur);
                    }

                    return ResponseEntity.ok(sessionRepository.save(session));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<Void> deleteSession(@PathVariable Long id) {
        return sessionRepository.findById(id)
                .map(session -> {
                    sessionRepository.delete(session);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> updateSessionStatus(@PathVariable Long id, @RequestBody StatusUpdateRequest request) {
        return sessionRepository.findById(id)
                .map(session -> {
                    String newStatus = request.getStatut();

                    // Validate status transitions
                    if (!isValidStatusTransition(session.getStatut(), newStatus)) {
                        return ResponseEntity.badRequest()
                                .body("Transition de statut invalide: " + session.getStatut() + " -> " + newStatus);
                    }

                    session.setStatut(newStatus);
                    return ResponseEntity.ok(sessionRepository.save(session));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/activate")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> activateSession(@PathVariable Long id) {
        return sessionRepository.findById(id)
                .map(session -> {
                    if (!"PLANIFIEE".equals(session.getStatut())) {
                        return ResponseEntity.badRequest()
                                .body("Seules les sessions planifiées peuvent être activées");
                    }
                    session.setStatut("EN_COURS");
                    return ResponseEntity.ok(sessionRepository.save(session));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> completeSession(@PathVariable Long id) {
        return sessionRepository.findById(id)
                .map(session -> {
                    if (!"EN_COURS".equals(session.getStatut())) {
                        return ResponseEntity.badRequest()
                                .body("Seules les sessions en cours peuvent être terminées");
                    }
                    session.setStatut("TERMINEE");
                    return ResponseEntity.ok(sessionRepository.save(session));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> cancelSession(@PathVariable Long id) {
        return sessionRepository.findById(id)
                .map(session -> {
                    if ("TERMINEE".equals(session.getStatut())) {
                        return ResponseEntity.badRequest()
                                .body("Une session terminée ne peut pas être annulée");
                    }
                    session.setStatut("ANNULEE");
                    return ResponseEntity.ok(sessionRepository.save(session));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private boolean isValidStatusTransition(String currentStatus, String newStatus) {
        if (currentStatus == null || currentStatus.equals(newStatus)) {
            return true;
        }

        return switch (currentStatus) {
            case "PLANIFIEE" -> "EN_COURS".equals(newStatus) || "ANNULEE".equals(newStatus);
            case "EN_COURS" -> "TERMINEE".equals(newStatus) || "ANNULEE".equals(newStatus);
            case "TERMINEE" -> false; // Cannot change from TERMINEE
            case "ANNULEE" -> false; // Cannot change from ANNULEE
            default -> false;
        };
    }

    public static class StatusUpdateRequest {
        private String statut;

        public String getStatut() {
            return statut;
        }

        public void setStatut(String statut) {
            this.statut = statut;
        }
    }

    // Inner class for request
    public static class SessionRequest {
        private String libelle;
        private java.time.LocalDate dateDebut;
        private java.time.LocalDate dateFin;
        private Integer capaciteMax;
        private String statut;
        private Long coursId;
        private Long formateurId;

        public String getLibelle() {
            return libelle;
        }

        public void setLibelle(String libelle) {
            this.libelle = libelle;
        }

        public java.time.LocalDate getDateDebut() {
            return dateDebut;
        }

        public void setDateDebut(java.time.LocalDate dateDebut) {
            this.dateDebut = dateDebut;
        }

        public java.time.LocalDate getDateFin() {
            return dateFin;
        }

        public void setDateFin(java.time.LocalDate dateFin) {
            this.dateFin = dateFin;
        }

        public Integer getCapaciteMax() {
            return capaciteMax;
        }

        public void setCapaciteMax(Integer capaciteMax) {
            this.capaciteMax = capaciteMax;
        }

        public String getStatut() {
            return statut;
        }

        public void setStatut(String statut) {
            this.statut = statut;
        }

        public Long getCoursId() {
            return coursId;
        }

        public void setCoursId(Long coursId) {
            this.coursId = coursId;
        }

        public Long getFormateurId() {
            return formateurId;
        }

        public void setFormateurId(Long formateurId) {
            this.formateurId = formateurId;
        }
    }
}
