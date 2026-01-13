package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Cours;
import com.trainingcenter.training_center_management.repository.CoursRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cours")
@CrossOrigin(origins = "*")
public class CoursController {

    @Autowired
    private CoursRepository coursRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public List<Cours> getAllCours() {
        return coursRepository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<Cours> getCoursById(@PathVariable Long id) {
        return coursRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> createCours(@RequestBody CoursRequest request) {
        try {
            Cours cours = new Cours();
            cours.setCode(request.getCode());
            cours.setTitre(request.getTitre());
            cours.setDescription(request.getDescription());
            cours.setCredits(request.getCredits() != null ? request.getCredits() : 0);
            cours.setCapaciteMax(request.getCapaciteMax() != null ? request.getCapaciteMax() : 0);
            cours.setDuree(request.getDuree());
            cours.setNiveau(request.getNiveau());
            cours.setTarif(request.getTarif());

            Cours savedCours = coursRepository.save(cours);
            return ResponseEntity.ok(savedCours);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating course: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> updateCours(@PathVariable Long id, @RequestBody CoursRequest request) {
        return coursRepository.findById(id)
                .map(cours -> {
                    if (request.getCode() != null)
                        cours.setCode(request.getCode());
                    if (request.getTitre() != null)
                        cours.setTitre(request.getTitre());
                    if (request.getDescription() != null)
                        cours.setDescription(request.getDescription());
                    if (request.getCredits() != null)
                        cours.setCredits(request.getCredits());
                    if (request.getCapaciteMax() != null)
                        cours.setCapaciteMax(request.getCapaciteMax());
                    if (request.getDuree() != null)
                        cours.setDuree(request.getDuree());
                    if (request.getNiveau() != null)
                        cours.setNiveau(request.getNiveau());
                    if (request.getTarif() != null)
                        cours.setTarif(request.getTarif());

                    return ResponseEntity.ok(coursRepository.save(cours));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Void> deleteCours(@PathVariable Long id) {
        return coursRepository.findById(id)
                .map(cours -> {
                    coursRepository.delete(cours);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    public static class CoursRequest {
        private String code;
        private String titre;
        private String description;
        private Integer credits;
        private Integer capaciteMax;
        private Integer duree;
        private String niveau;
        private Double tarif;

        // Getters and Setters
        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }

        public String getTitre() {
            return titre;
        }

        public void setTitre(String titre) {
            this.titre = titre;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public Integer getCredits() {
            return credits;
        }

        public void setCredits(Integer credits) {
            this.credits = credits;
        }

        public Integer getCapaciteMax() {
            return capaciteMax;
        }

        public void setCapaciteMax(Integer capaciteMax) {
            this.capaciteMax = capaciteMax;
        }

        public Integer getDuree() {
            return duree;
        }

        public void setDuree(Integer duree) {
            this.duree = duree;
        }

        public String getNiveau() {
            return niveau;
        }

        public void setNiveau(String niveau) {
            this.niveau = niveau;
        }

        public Double getTarif() {
            return tarif;
        }

        public void setTarif(Double tarif) {
            this.tarif = tarif;
        }
    }
}
