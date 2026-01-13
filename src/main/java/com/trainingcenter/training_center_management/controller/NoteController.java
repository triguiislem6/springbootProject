package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Note;
import com.trainingcenter.training_center_management.repository.NoteRepository;
import com.trainingcenter.training_center_management.repository.InscriptionRepository;
import com.trainingcenter.training_center_management.repository.FormateurRepository;
import com.trainingcenter.training_center_management.repository.EtudiantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.util.List;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "*")
public class NoteController {

    @Autowired
    private NoteRepository noteRepository;

    @Autowired
    private InscriptionRepository inscriptionRepository;

    @Autowired
    private FormateurRepository formateurRepository;

    @Autowired
    private EtudiantRepository etudiantRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public List<Note> getAllNotes() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        boolean isFormateur = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FORMATEUR"));
        boolean isEtudiant = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ETUDIANT"));

        // FORMATEUR sees only notes for students in their sessions
        if (isFormateur) {
            return formateurRepository.findByEmail(email)
                    .map(formateur -> noteRepository.findByFormateurId(formateur.getId()))
                    .orElse(List.of());
        }

        // ETUDIANT sees only their own notes
        if (isEtudiant) {
            var etudiant = etudiantRepository.findByEmail(email);
            if (etudiant == null) {
                return List.of();
            }
            return noteRepository.findByEtudiantId(etudiant.getId());
        }

        // ADMINISTRATEUR sees all notes
        return noteRepository.findAll();
    }

    @GetMapping("/paginated")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public Page<Note> getNotesPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        boolean isFormateur = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FORMATEUR"));
        boolean isEtudiant = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ETUDIANT"));

        Pageable pageable = PageRequest.of(page, size);

        // FORMATEUR sees only notes for students in their sessions
        if (isFormateur) {
            return formateurRepository.findByEmail(email)
                    .map(formateur -> {
                        List<Note> allForFormateur = noteRepository.findByFormateurId(formateur.getId());
                        int start = Math.toIntExact(pageable.getOffset());
                        int end = Math.min(start + pageable.getPageSize(), allForFormateur.size());
                        List<Note> content = start > end ? List.of() : allForFormateur.subList(start, end);
                        return new PageImpl<>(content, pageable, allForFormateur.size());
                    })
                    .orElse(new PageImpl<>(List.of(), pageable, 0));
        }

        // ETUDIANT sees only their own notes
        if (isEtudiant) {
            var etudiant = etudiantRepository.findByEmail(email);
            if (etudiant == null) {
                return new PageImpl<>(List.of(), pageable, 0);
            }

            List<Note> allForStudent = noteRepository.findByEtudiantId(etudiant.getId());
            int start = Math.toIntExact(pageable.getOffset());
            int end = Math.min(start + pageable.getPageSize(), allForStudent.size());
            List<Note> content = start > end ? List.of() : allForStudent.subList(start, end);
            return new PageImpl<>(content, pageable, allForStudent.size());
        }

        // ADMINISTRATEUR sees all notes
        return noteRepository.findAll(pageable);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR', 'ETUDIANT')")
    public ResponseEntity<Note> getNoteById(@PathVariable Long id) {
        return noteRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> createNote(@RequestBody NoteRequest request) {
        try {
            Note note = new Note();
            note.setValeur(request.getValeur());
            note.setType(request.getType());
            note.setDateEvaluation(request.getDateEvaluation());

            if (request.getInscriptionId() != null) {
                inscriptionRepository.findById(request.getInscriptionId())
                        .ifPresent(note::setInscription);
            }

            Note savedNote = noteRepository.save(note);
            return ResponseEntity.ok(savedNote);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating grade: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
    public ResponseEntity<?> updateNote(@PathVariable Long id, @RequestBody NoteRequest request) {
        return noteRepository.findById(id)
                .map(note -> {
                    if (request.getValeur() != null)
                        note.setValeur(request.getValeur());
                    if (request.getType() != null)
                        note.setType(request.getType());
                    if (request.getDateEvaluation() != null)
                        note.setDateEvaluation(request.getDateEvaluation());

                    if (request.getInscriptionId() != null) {
                        inscriptionRepository.findById(request.getInscriptionId())
                                .ifPresent(note::setInscription);
                    }

                    return ResponseEntity.ok(noteRepository.save(note));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATEUR')")
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        return noteRepository.findById(id)
                .map(note -> {
                    noteRepository.delete(note);
                    return ResponseEntity.ok().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    public static class NoteRequest {
        private Double valeur;
        private String type;
        private java.time.LocalDate dateEvaluation;
        private Long inscriptionId;

        // Getters and Setters
        public Double getValeur() {
            return valeur;
        }

        public void setValeur(Double valeur) {
            this.valeur = valeur;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public java.time.LocalDate getDateEvaluation() {
            return dateEvaluation;
        }

        public void setDateEvaluation(java.time.LocalDate dateEvaluation) {
            this.dateEvaluation = dateEvaluation;
        }

        public Long getInscriptionId() {
            return inscriptionId;
        }

        public void setInscriptionId(Long inscriptionId) {
            this.inscriptionId = inscriptionId;
        }
    }
}
