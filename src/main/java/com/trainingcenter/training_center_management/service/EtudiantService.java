package com.trainingcenter.training_center_management.service;

import com.trainingcenter.training_center_management.entity.Etudiant;
import com.trainingcenter.training_center_management.repository.EtudiantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EtudiantService {
    /**
     * Calculate the average grade (moyenne) for a given Etudiant by ID.
     * Returns 0.0 if no notes are found.
     */
    public double getMoyenne(Long etudiantId) {
        Optional<Etudiant> etudiantOpt = etudiantRepository.findById(etudiantId);
        if (etudiantOpt.isEmpty()) {
            throw new RuntimeException("Etudiant not found with id " + etudiantId);
        }
        Etudiant etudiant = etudiantOpt.get();
        double total = 0.0;
        int count = 0;
        if (etudiant.getInscriptions() != null) {
            for (com.trainingcenter.training_center_management.entity.Inscription inscription : etudiant
                    .getInscriptions()) {
                if (inscription.getNotes() != null) {
                    for (com.trainingcenter.training_center_management.entity.Note note : inscription.getNotes()) {
                        total += note.getValeur();
                        count++;
                    }
                }
            }
        }
        return count > 0 ? total / count : 0.0;
    }

    @Autowired
    private EtudiantRepository etudiantRepository;

    public List<Etudiant> getAllEtudiants() {
        return etudiantRepository.findAll();
    }

    public Optional<Etudiant> getEtudiantById(Long id) {
        return etudiantRepository.findById(id);
    }

    public Etudiant saveEtudiant(Etudiant etudiant) {
        return etudiantRepository.save(etudiant);
    }

    public void deleteEtudiant(Long id) {
        etudiantRepository.deleteById(id);
    }

    /**
     * Returns the list of courses (Cours) for a given Etudiant by ID.
     */
    public List<com.trainingcenter.training_center_management.entity.Cours> getCoursForEtudiant(Long etudiantId) {
        Optional<Etudiant> etudiantOpt = etudiantRepository.findById(etudiantId);
        if (etudiantOpt.isEmpty()) {
            throw new RuntimeException("Etudiant not found with id " + etudiantId);
        }
        Etudiant etudiant = etudiantOpt.get();
        List<com.trainingcenter.training_center_management.entity.Cours> coursList = new java.util.ArrayList<>();
        if (etudiant.getInscriptions() != null) {
            for (com.trainingcenter.training_center_management.entity.Inscription inscription : etudiant
                    .getInscriptions()) {
                if (inscription.getCours() != null) {
                    coursList.add(inscription.getCours());
                }
            }
        }
        return coursList;
    }
}
