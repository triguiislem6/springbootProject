package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Specialite;
import com.trainingcenter.training_center_management.repository.SpecialiteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/specialites")
@CrossOrigin(origins = "*")
public class SpecialiteController {

    @Autowired
    private SpecialiteRepository specialiteRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public List<Specialite> getAllSpecialites() {
        return specialiteRepository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<Specialite> getSpecialiteById(@PathVariable Long id) {
        return specialiteRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public Specialite createSpecialite(@RequestBody Specialite specialite) {
        return specialiteRepository.save(specialite);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Specialite> updateSpecialite(@PathVariable Long id,
            @RequestBody Specialite specialiteDetails) {
        return specialiteRepository.findById(id)
                .map(specialite -> {
                    specialite.setCode(specialiteDetails.getCode());
                    specialite.setNom(specialiteDetails.getNom());
                    specialite.setDescription(specialiteDetails.getDescription());
                    return ResponseEntity.ok(specialiteRepository.save(specialite));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Void> deleteSpecialite(@PathVariable Long id) {
        return specialiteRepository.findById(id)
                .map(specialite -> {
                    specialiteRepository.delete(specialite);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
