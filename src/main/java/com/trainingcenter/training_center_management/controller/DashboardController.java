package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.repository.*;
import com.trainingcenter.training_center_management.entity.Etudiant;
import com.trainingcenter.training_center_management.entity.SessionPedagogique;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

        @Autowired
        private EtudiantRepository etudiantRepository;

        @Autowired
        private FormateurRepository formateurRepository;

        @Autowired
        private CoursRepository coursRepository;

        @Autowired
        private InscriptionRepository inscriptionRepository;

        @Autowired
        private SessionPedagogiqueRepository sessionRepository;

        @Autowired
        private NoteRepository noteRepository;

        @GetMapping("/stats")
        @PreAuthorize("hasAnyRole('ADMINISTRATEUR', 'FORMATEUR')")
        public ResponseEntity<Map<String, Object>> getDashboardStats() {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                String email = authentication.getName();
                boolean isFormateur = authentication.getAuthorities().stream()
                                .anyMatch(a -> a.getAuthority().equals("ROLE_FORMATEUR"));

                Map<String, Object> stats = new HashMap<>();

                if (isFormateur) {
                        // FORMATEUR sees only their own data
                        return formateurRepository.findByEmail(email)
                                        .map(formateur -> {
                                                List<SessionPedagogique> mySessions = sessionRepository
                                                                .findByFormateur(formateur);
                                                List<Etudiant> myStudents = etudiantRepository
                                                                .findByFormateurId(formateur.getId());
                                                var allNotes = noteRepository.findAll();
                                                var allInscriptions = inscriptionRepository.findAll();

                                                stats.put("totalStudents", myStudents.size());
                                                stats.put("totalTrainers", 1L); // Only themselves
                                                stats.put("totalCourses", mySessions.stream()
                                                                .map(s -> s.getCours()).distinct().count());
                                                stats.put("activeSessions", mySessions.stream()
                                                                .filter(s -> "EN_COURS".equals(s.getStatut())
                                                                                || "PLANIFIEE".equals(s.getStatut()))
                                                                .count());

                                                // Calculate grades only for their students
                                                var myNotes = allNotes.stream()
                                                                .filter(note -> myStudents.stream()
                                                                                .anyMatch(student -> student.getId()
                                                                                                .equals(note.getInscription()
                                                                                                                .getEtudiant()
                                                                                                                .getId())))
                                                                .toList();

                                                double averageGrade = myNotes.stream()
                                                                .mapToDouble(note -> note.getValeur())
                                                                .average()
                                                                .orElse(0.0);
                                                stats.put("averageGrade", Math.round(averageGrade * 100.0) / 100.0);
                                                stats.put("totalEnrollments", allInscriptions.stream()
                                                                .filter(i -> mySessions.contains(i.getSession()))
                                                                .count());
                                                stats.put("recentEnrollments", stats.get("totalEnrollments"));

                                                // Grade distribution for their students only
                                                long excellentCount = myNotes.stream().filter(n -> n.getValeur() >= 16)
                                                                .count();
                                                long goodCount = myNotes.stream()
                                                                .filter(n -> n.getValeur() >= 12 && n.getValeur() < 16)
                                                                .count();
                                                long passableCount = myNotes.stream()
                                                                .filter(n -> n.getValeur() >= 10 && n.getValeur() < 12)
                                                                .count();
                                                long insufficientCount = myNotes.stream()
                                                                .filter(n -> n.getValeur() < 10).count();

                                                Map<String, Long> gradeDistribution = new HashMap<>();
                                                gradeDistribution.put("excellent", excellentCount);
                                                gradeDistribution.put("good", goodCount);
                                                gradeDistribution.put("passable", passableCount);
                                                gradeDistribution.put("insufficient", insufficientCount);
                                                stats.put("gradeDistribution", gradeDistribution);

                                                return ResponseEntity.ok(stats);
                                        })
                                        .orElse(ResponseEntity.notFound().build());
                }

                // ADMINISTRATEUR sees all data
                stats.put("totalStudents", etudiantRepository.count());
                stats.put("totalTrainers", formateurRepository.count());
                stats.put("totalCourses", coursRepository.count());
                var allNotes = noteRepository.findAll();
                var allSessions = sessionRepository.findAll();

                stats.put("totalEnrollments", inscriptionRepository.count());
                stats.put("activeSessions", allSessions.stream()
                                .filter(s -> "EN_COURS".equals(s.getStatut()) || "PLANIFIEE".equals(s.getStatut()))
                                .count());

                // Recent enrollments (last 30 days would require date filtering)
                long recentEnrollments = inscriptionRepository.count();
                stats.put("recentEnrollments", recentEnrollments);

                // Average grade
                double averageGrade = allNotes.stream()
                                .mapToDouble(note -> note.getValeur())
                                .average()
                                .orElse(0.0);
                stats.put("averageGrade", Math.round(averageGrade * 100.0) / 100.0);

                // Grade distribution
                long excellentCount = allNotes.stream()
                                .filter(n -> n.getValeur() >= 16).count();
                long goodCount = allNotes.stream()
                                .filter(n -> n.getValeur() >= 12 && n.getValeur() < 16).count();
                long passableCount = allNotes.stream()
                                .filter(n -> n.getValeur() >= 10 && n.getValeur() < 12).count();
                long insufficientCount = allNotes.stream()
                                .filter(n -> n.getValeur() < 10).count();

                Map<String, Long> gradeDistribution = new HashMap<>();
                gradeDistribution.put("excellent", excellentCount);
                gradeDistribution.put("good", goodCount);
                gradeDistribution.put("passable", passableCount);
                gradeDistribution.put("insufficient", insufficientCount);
                stats.put("gradeDistribution", gradeDistribution);

                return ResponseEntity.ok(stats);
        }
}
