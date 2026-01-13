package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Groupe;
import com.trainingcenter.training_center_management.repository.GroupeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groupes")
@CrossOrigin(origins = "*")
public class GroupeController {

    @Autowired
    private GroupeRepository groupeRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public List<Groupe> getAllGroupes() {
        return groupeRepository.findAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<Groupe> getGroupeById(@PathVariable Long id) {
        return groupeRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public Groupe createGroupe(@RequestBody Groupe groupe) {
        return groupeRepository.save(groupe);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Groupe> updateGroupe(@PathVariable Long id, @RequestBody Groupe groupeDetails) {
        return groupeRepository.findById(id)
                .map(groupe -> {
                    groupe.setCode(groupeDetails.getCode());
                    groupe.setNom(groupeDetails.getNom());
                    groupe.setDescription(groupeDetails.getDescription());
                    groupe.setEffectifMax(groupeDetails.getEffectifMax());
                    return ResponseEntity.ok(groupeRepository.save(groupe));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Void> deleteGroupe(@PathVariable Long id) {
        return groupeRepository.findById(id)
                .map(groupe -> {
                    groupeRepository.delete(groupe);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
