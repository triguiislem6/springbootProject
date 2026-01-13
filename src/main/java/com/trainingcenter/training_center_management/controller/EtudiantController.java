package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Etudiant;
import com.trainingcenter.training_center_management.repository.EtudiantRepository;
import com.trainingcenter.training_center_management.repository.GroupeRepository;
import com.trainingcenter.training_center_management.repository.SpecialiteRepository;
import com.trainingcenter.training_center_management.repository.FormateurRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/etudiants")
@CrossOrigin(origins = "*")
public class EtudiantController {

    @Autowired
    private EtudiantRepository etudiantRepository;

    @Autowired
    private GroupeRepository groupeRepository;

    @Autowired
    private SpecialiteRepository specialiteRepository;

    @Autowired
    private FormateurRepository formateurRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public List<Etudiant> getAllEtudiants() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        // FORMATEUR sees only students in their sessions
        if (authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FORMATEUR"))) {
            return formateurRepository.findByEmail(email)
                    .map(formateur -> etudiantRepository.findByFormateurId(formateur.getId()))
                    .orElse(List.of());
        }

        // ADMINISTRATEUR sees all students
        return etudiantRepository.findAll();
    }

    @GetMapping("/paginated")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public Page<Etudiant> getEtudiantsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        Pageable pageable = PageRequest.of(page, size);

        // FORMATEUR sees only students in their sessions
        if (authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FORMATEUR"))) {
            return formateurRepository.findByEmail(email)
                    .map(formateur -> {
                        List<Etudiant> allForFormateur = etudiantRepository.findByFormateurId(formateur.getId());
                        int start = Math.toIntExact(pageable.getOffset());
                        int end = Math.min(start + pageable.getPageSize(), allForFormateur.size());
                        List<Etudiant> content = start > end ? List.of() : allForFormateur.subList(start, end);
                        return new PageImpl<>(content, pageable, allForFormateur.size());
                    })
                    .orElse(new PageImpl<>(List.of(), pageable, 0));
        }

        // ADMINISTRATEUR sees all students
        return etudiantRepository.findAll(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<Etudiant> getEtudiantById(@PathVariable Long id) {
        return etudiantRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> createEtudiant(@RequestBody EtudiantRequest request) {
        try {
            Etudiant etudiant = new Etudiant();
            etudiant.setMatricule(request.getMatricule());
            etudiant.setNom(request.getNom());
            etudiant.setPrenom(request.getPrenom());
            etudiant.setEmail(request.getEmail());
            etudiant.setTelephone(request.getTelephone());
            etudiant.setAdresse(request.getAdresse());
            etudiant.setDateNaissance(request.getDateNaissance());
            etudiant.setDateInscription(request.getDateInscription());

            if (request.getGroupeId() != null) {
                groupeRepository.findById(request.getGroupeId())
                        .ifPresent(etudiant::setGroupe);
            }

            if (request.getSpecialiteId() != null) {
                specialiteRepository.findById(request.getSpecialiteId())
                        .ifPresent(etudiant::setSpecialite);
            }

            Etudiant savedEtudiant = etudiantRepository.save(etudiant);
            return ResponseEntity.ok(savedEtudiant);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating student: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<?> updateEtudiant(@PathVariable Long id, @RequestBody EtudiantRequest request) {
        return etudiantRepository.findById(id)
                .map(etudiant -> {
                    if (request.getMatricule() != null)
                        etudiant.setMatricule(request.getMatricule());
                    if (request.getNom() != null)
                        etudiant.setNom(request.getNom());
                    if (request.getPrenom() != null)
                        etudiant.setPrenom(request.getPrenom());
                    if (request.getEmail() != null)
                        etudiant.setEmail(request.getEmail());
                    if (request.getTelephone() != null)
                        etudiant.setTelephone(request.getTelephone());
                    if (request.getAdresse() != null)
                        etudiant.setAdresse(request.getAdresse());
                    if (request.getDateNaissance() != null)
                        etudiant.setDateNaissance(request.getDateNaissance());
                    if (request.getDateInscription() != null)
                        etudiant.setDateInscription(request.getDateInscription());

                    if (request.getGroupeId() != null) {
                        groupeRepository.findById(request.getGroupeId())
                                .ifPresent(etudiant::setGroupe);
                    }

                    if (request.getSpecialiteId() != null) {
                        specialiteRepository.findById(request.getSpecialiteId())
                                .ifPresent(etudiant::setSpecialite);
                    }

                    return ResponseEntity.ok(etudiantRepository.save(etudiant));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Void> deleteEtudiant(@PathVariable Long id) {
        return etudiantRepository.findById(id)
                .map(etudiant -> {
                    etudiantRepository.delete(etudiant);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/moyenne")
    public ResponseEntity<?> getStudentAverage(@PathVariable Long id) {
        return etudiantRepository.findById(id)
                .map(etudiant -> {
                    double moyenne = calculateStudentAverage(etudiant);
                    return ResponseEntity.ok(new AverageResponse(moyenne));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private double calculateStudentAverage(Etudiant etudiant) {
        if (etudiant.getInscriptions() == null || etudiant.getInscriptions().isEmpty()) {
            return 0.0;
        }

        double totalNotes = 0.0;
        int noteCount = 0;

        for (var inscription : etudiant.getInscriptions()) {
            if (inscription.getNotes() != null) {
                for (var note : inscription.getNotes()) {
                    totalNotes += note.getValeur();
                    noteCount++;
                }
            }
        }

        return noteCount > 0 ? totalNotes / noteCount : 0.0;
    }

    public static class AverageResponse {
        private double moyenne;

        public AverageResponse(double moyenne) {
            this.moyenne = moyenne;
        }

        public double getMoyenne() {
            return moyenne;
        }

        public void setMoyenne(double moyenne) {
            this.moyenne = moyenne;
        }
    }

    public static class EtudiantRequest {
        private String matricule;
        private String nom;
        private String prenom;
        private String email;
        private String telephone;
        private String adresse;
        private java.time.LocalDate dateNaissance;
        private java.time.LocalDate dateInscription;
        private Long groupeId;
        private Long specialiteId;

        // Getters and Setters
        public String getMatricule() {
            return matricule;
        }

        public void setMatricule(String matricule) {
            this.matricule = matricule;
        }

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

        public java.time.LocalDate getDateNaissance() {
            return dateNaissance;
        }

        public void setDateNaissance(java.time.LocalDate dateNaissance) {
            this.dateNaissance = dateNaissance;
        }

        public java.time.LocalDate getDateInscription() {
            return dateInscription;
        }

        public void setDateInscription(java.time.LocalDate dateInscription) {
            this.dateInscription = dateInscription;
        }

        public Long getGroupeId() {
            return groupeId;
        }

        public void setGroupeId(Long groupeId) {
            this.groupeId = groupeId;
        }

        public Long getSpecialiteId() {
            return specialiteId;
        }

        public void setSpecialiteId(Long specialiteId) {
            this.specialiteId = specialiteId;
        }
    }
}
