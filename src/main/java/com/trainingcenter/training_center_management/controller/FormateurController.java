package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Formateur;
import com.trainingcenter.training_center_management.repository.FormateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/formateurs")
@CrossOrigin(origins = "*")
public class FormateurController {

    @Autowired
    private FormateurRepository formateurRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public List<Formateur> getAllFormateurs() {
        return formateurRepository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Formateur> getFormateurById(@PathVariable Long id) {
        return formateurRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> createFormateur(@RequestBody FormateurRequest request) {
        try {
            Formateur formateur = new Formateur();
            formateur.setNom(request.getNom());
            formateur.setPrenom(request.getPrenom());
            formateur.setEmail(request.getEmail());
            formateur.setTelephone(request.getTelephone());
            formateur.setAdresse(request.getAdresse());
            formateur.setSpecialite(request.getSpecialite());

            Formateur savedFormateur = formateurRepository.save(formateur);
            return ResponseEntity.ok(savedFormateur);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating trainer: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> updateFormateur(@PathVariable Long id, @RequestBody FormateurRequest request) {
        return formateurRepository.findById(id)
                .map(formateur -> {
                    if (request.getNom() != null)
                        formateur.setNom(request.getNom());
                    if (request.getPrenom() != null)
                        formateur.setPrenom(request.getPrenom());
                    if (request.getEmail() != null)
                        formateur.setEmail(request.getEmail());
                    if (request.getTelephone() != null)
                        formateur.setTelephone(request.getTelephone());
                    if (request.getAdresse() != null)
                        formateur.setAdresse(request.getAdresse());
                    if (request.getSpecialite() != null)
                        formateur.setSpecialite(request.getSpecialite());

                    return ResponseEntity.ok(formateurRepository.save(formateur));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Void> deleteFormateur(@PathVariable Long id) {
        return formateurRepository.findById(id)
                .map(formateur -> {
                    formateurRepository.delete(formateur);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    public static class FormateurRequest {
        private String nom;
        private String prenom;
        private String email;
        private String telephone;
        private String adresse;
        private String specialite;

        // Getters and Setters
        public String getNom() {
            return nom;
        }

        public void setNom(String nom) {
            this.nom = nom;
        }

        public String getPrenom() {
            return prenom;
        }

        public void setPrenom(String prenom) {
            this.prenom = prenom;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getTelephone() {
            return telephone;
        }

        public void setTelephone(String telephone) {
            this.telephone = telephone;
        }

        public String getAdresse() {
            return adresse;
        }

        public void setAdresse(String adresse) {
            this.adresse = adresse;
        }

        public String getSpecialite() {
            return specialite;
        }

        public void setSpecialite(String specialite) {
            this.specialite = specialite;
        }
    }
}
