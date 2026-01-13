package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.training_center_management.entity.Administrateur;
import com.trainingcenter.training_center_management.repository.*;
import com.trainingcenter.training_center_management.entity.Etudiant;
import com.trainingcenter.training_center_management.entity.Formateur;
import com.trainingcenter.training_center_management.entity.SessionPedagogique;
import com.trainingcenter.training_center_management.entity.Groupe;
import com.trainingcenter.training_center_management.entity.Specialite;
import com.trainingcenter.training_center_management.entity.Cours;
import com.trainingcenter.training_center_management.entity.Inscription;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Controller
@RequestMapping("/admin")
public class AdminController {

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

    @Autowired
    private GroupeRepository groupeRepository;

    @Autowired
    private SpecialiteRepository specialiteRepository;

    @Autowired
    private EmploiDuTempsRepository emploiDuTempsRepository;

    @Autowired
    private AdministrateurRepository administrateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    public String rootRedirect() {
        return "redirect:/admin/dashboard";
    }

    @GetMapping("/login")
    public String loginPage() {
        return "admin/login";
    }

    @GetMapping("/register")
    public String registerPage(Model model) {
        model.addAttribute("admin", new Administrateur());
        return "admin/register";
    }

    @PostMapping("/register")
    public String registerAdmin(
            @RequestParam String nom,
            @RequestParam String prenom,
            @RequestParam String email,
            @RequestParam String motPasse,
            RedirectAttributes redirectAttributes) {

        if (administrateurRepository.findByEmail(email) != null) {
            redirectAttributes.addFlashAttribute("error", "Cet email est déjà utilisé.");
            return "redirect:/admin/register";
        }

        Administrateur admin = new Administrateur();
        admin.setNom(nom);
        admin.setPrenom(prenom);
        admin.setEmail(email);
        admin.setMotPasse(passwordEncoder.encode(motPasse));

        administrateurRepository.save(admin);

        redirectAttributes.addFlashAttribute("success",
                "Compte administrateur créé avec succès. Vous pouvez maintenant vous connecter.");
        return "redirect:/admin/login";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalStudents", etudiantRepository.count());
        stats.put("totalTrainers", formateurRepository.count());
        stats.put("totalCourses", coursRepository.count());

        var allNotes = noteRepository.findAll();
        var allSessions = sessionRepository.findAll();

        stats.put("totalEnrollments", inscriptionRepository.count());
        stats.put("activeSessions", allSessions.stream()
                .filter(s -> "EN_COURS".equals(s.getStatut()) || "PLANIFIEE".equals(s.getStatut()))
                .count());

        double averageGrade = allNotes.stream()
                .mapToDouble(note -> note.getValeur())
                .average()
                .orElse(0.0);
        stats.put("averageGrade", Math.round(averageGrade * 100.0) / 100.0);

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

        model.addAttribute("stats", stats);
        return "admin/dashboard";
    }

    @GetMapping("/etudiants")
    public String listEtudiants(Model model) {
        List<Etudiant> etudiants = etudiantRepository.findAll();
        model.addAttribute("etudiants", etudiants);
        return "admin/etudiants";
    }

    @GetMapping("/etudiants/new")
    public String newEtudiantForm(Model model) {
        model.addAttribute("etudiant", new Etudiant());
        model.addAttribute("groupes", groupeRepository.findAll());
        model.addAttribute("specialites", specialiteRepository.findAll());
        return "admin/etudiant-form";
    }

    @GetMapping("/etudiants/{id}/edit")
    public String editEtudiantForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        Etudiant etudiant = etudiantRepository.findById(id).orElse(null);
        if (etudiant == null) {
            redirectAttributes.addFlashAttribute("error", "Étudiant introuvable.");
            return "redirect:/admin/etudiants";
        }
        model.addAttribute("etudiant", etudiant);
        model.addAttribute("groupes", groupeRepository.findAll());
        model.addAttribute("specialites", specialiteRepository.findAll());
        return "admin/etudiant-form";
    }

    @PostMapping("/etudiants/save")
    public String saveEtudiant(
            @RequestParam(required = false) Long id,
            @RequestParam String nom,
            @RequestParam String prenom,
            @RequestParam String email,
            @RequestParam(required = false) String telephone,
            @RequestParam(required = false) String adresse,
            @RequestParam(required = false) Long groupeId,
            @RequestParam(required = false) Long specialiteId,
            RedirectAttributes redirectAttributes) {

        Etudiant etudiant = (id != null)
                ? etudiantRepository.findById(id).orElse(new Etudiant())
                : new Etudiant();

        etudiant.setNom(nom);
        etudiant.setPrenom(prenom);
        etudiant.setEmail(email);
        etudiant.setTelephone(telephone);
        etudiant.setAdresse(adresse);

        if (groupeId != null) {
            groupeRepository.findById(groupeId).ifPresent(etudiant::setGroupe);
        } else {
            etudiant.setGroupe(null);
        }

        if (specialiteId != null) {
            specialiteRepository.findById(specialiteId).ifPresent(etudiant::setSpecialite);
        } else {
            etudiant.setSpecialite(null);
        }

        etudiantRepository.save(etudiant);
        redirectAttributes.addFlashAttribute("success", "Étudiant enregistré avec succès.");
        return "redirect:/admin/etudiants";
    }

    @PostMapping("/etudiants/{id}/delete")
    public String deleteEtudiant(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (etudiantRepository.existsById(id)) {
            etudiantRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Étudiant supprimé.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Étudiant introuvable.");
        }
        return "redirect:/admin/etudiants";
    }

    @GetMapping("/formateurs")
    public String listFormateurs(Model model) {
        List<Formateur> formateurs = formateurRepository.findAll();
        model.addAttribute("formateurs", formateurs);
        return "admin/formateurs";
    }

    @GetMapping("/formateurs/new")
    public String newFormateurForm(Model model) {
        model.addAttribute("formateur", new Formateur());
        return "admin/formateur-form";
    }

    @GetMapping("/formateurs/{id}/edit")
    public String editFormateurForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        Formateur formateur = formateurRepository.findById(id).orElse(null);
        if (formateur == null) {
            redirectAttributes.addFlashAttribute("error", "Formateur introuvable.");
            return "redirect:/admin/formateurs";
        }
        model.addAttribute("formateur", formateur);
        return "admin/formateur-form";
    }

    @PostMapping("/formateurs/save")
    public String saveFormateur(
            @RequestParam(required = false) Long id,
            @RequestParam String nom,
            @RequestParam String prenom,
            @RequestParam String email,
            @RequestParam(required = false) String telephone,
            @RequestParam(required = false) String adresse,
            @RequestParam(required = false) String specialite,
            RedirectAttributes redirectAttributes) {

        Formateur formateur = (id != null)
                ? formateurRepository.findById(id).orElse(new Formateur())
                : new Formateur();

        formateur.setNom(nom);
        formateur.setPrenom(prenom);
        formateur.setEmail(email);
        formateur.setTelephone(telephone);
        formateur.setAdresse(adresse);
        formateur.setSpecialite(specialite);

        formateurRepository.save(formateur);
        redirectAttributes.addFlashAttribute("success", "Formateur enregistré avec succès.");
        return "redirect:/admin/formateurs";
    }

    @PostMapping("/formateurs/{id}/delete")
    public String deleteFormateur(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (formateurRepository.existsById(id)) {
            formateurRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Formateur supprimé.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Formateur introuvable.");
        }
        return "redirect:/admin/formateurs";
    }

    @GetMapping("/groupes")
    public String listGroupes(Model model) {
        List<Groupe> groupes = groupeRepository.findAll();
        model.addAttribute("groupes", groupes);
        return "admin/groupes";
    }

    @GetMapping("/groupes/new")
    public String newGroupeForm(Model model) {
        model.addAttribute("groupe", new Groupe());
        return "admin/groupe-form";
    }

    @GetMapping("/groupes/{id}/edit")
    public String editGroupeForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        Groupe groupe = groupeRepository.findById(id).orElse(null);
        if (groupe == null) {
            redirectAttributes.addFlashAttribute("error", "Groupe introuvable.");
            return "redirect:/admin/groupes";
        }
        model.addAttribute("groupe", groupe);
        return "admin/groupe-form";
    }

    @PostMapping("/groupes/save")
    public String saveGroupe(Groupe groupe, RedirectAttributes redirectAttributes) {
        groupeRepository.save(groupe);
        redirectAttributes.addFlashAttribute("success", "Groupe enregistré avec succès.");
        return "redirect:/admin/groupes";
    }

    @PostMapping("/groupes/{id}/delete")
    public String deleteGroupe(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (groupeRepository.existsById(id)) {
            groupeRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Groupe supprimé.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Groupe introuvable.");
        }
        return "redirect:/admin/groupes";
    }

    @GetMapping("/specialites")
    public String listSpecialites(Model model) {
        List<Specialite> specialites = specialiteRepository.findAll();
        model.addAttribute("specialites", specialites);
        return "admin/specialites";
    }

    @GetMapping("/specialites/new")
    public String newSpecialiteForm(Model model) {
        model.addAttribute("specialite", new Specialite());
        return "admin/specialite-form";
    }

    @GetMapping("/specialites/{id}/edit")
    public String editSpecialiteForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        Specialite specialite = specialiteRepository.findById(id).orElse(null);
        if (specialite == null) {
            redirectAttributes.addFlashAttribute("error", "Spécialité introuvable.");
            return "redirect:/admin/specialites";
        }
        model.addAttribute("specialite", specialite);
        return "admin/specialite-form";
    }

    @PostMapping("/specialites/save")
    public String saveSpecialite(Specialite specialite, RedirectAttributes redirectAttributes) {
        specialiteRepository.save(specialite);
        redirectAttributes.addFlashAttribute("success", "Spécialité enregistrée avec succès.");
        return "redirect:/admin/specialites";
    }

    @PostMapping("/specialites/{id}/delete")
    public String deleteSpecialite(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (specialiteRepository.existsById(id)) {
            specialiteRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Spécialité supprimée.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Spécialité introuvable.");
        }
        return "redirect:/admin/specialites";
    }

    @GetMapping("/cours")
    public String listCours(Model model) {
        List<Cours> coursList = coursRepository.findAll();
        model.addAttribute("coursList", coursList);
        return "admin/cours";
    }

    @GetMapping("/cours/new")
    public String newCoursForm(Model model) {
        model.addAttribute("cours", new Cours());
        return "admin/cours-form";
    }

    @GetMapping("/cours/{id}/edit")
    public String editCoursForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        Cours cours = coursRepository.findById(id).orElse(null);
        if (cours == null) {
            redirectAttributes.addFlashAttribute("error", "Cours introuvable.");
            return "redirect:/admin/cours";
        }
        model.addAttribute("cours", cours);
        return "admin/cours-form";
    }

    @PostMapping("/cours/save")
    public String saveCours(Cours cours, RedirectAttributes redirectAttributes) {
        coursRepository.save(cours);
        redirectAttributes.addFlashAttribute("success", "Cours enregistré avec succès.");
        return "redirect:/admin/cours";
    }

    @PostMapping("/cours/{id}/delete")
    public String deleteCours(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (coursRepository.existsById(id)) {
            coursRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Cours supprimé.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Cours introuvable.");
        }
        return "redirect:/admin/cours";
    }

    @GetMapping("/sessions")
    public String listSessions(Model model) {
        List<SessionPedagogique> sessions = sessionRepository.findAll();
        model.addAttribute("sessions", sessions);
        return "admin/sessions";
    }

    @GetMapping("/sessions/new")
    public String newSessionForm(Model model) {
        model.addAttribute("session", new SessionPedagogique());
        model.addAttribute("coursList", coursRepository.findAll());
        model.addAttribute("formateurs", formateurRepository.findAll());
        return "admin/session-form";
    }

    @GetMapping("/sessions/{id}/edit")
    public String editSessionForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        SessionPedagogique session = sessionRepository.findById(id).orElse(null);
        if (session == null) {
            redirectAttributes.addFlashAttribute("error", "Session introuvable.");
            return "redirect:/admin/sessions";
        }
        model.addAttribute("session", session);
        model.addAttribute("coursList", coursRepository.findAll());
        model.addAttribute("formateurs", formateurRepository.findAll());
        return "admin/session-form";
    }

    @PostMapping("/sessions/save")
    public String saveSession(
            @RequestParam(required = false) Long id,
            @RequestParam String libelle,
            @RequestParam(required = false) String dateDebut,
            @RequestParam(required = false) String dateFin,
            @RequestParam(required = false) Integer capaciteMax,
            @RequestParam(required = false) String statut,
            @RequestParam Long coursId,
            @RequestParam Long formateurId,
            RedirectAttributes redirectAttributes) {

        SessionPedagogique session = (id != null)
                ? sessionRepository.findById(id).orElse(new SessionPedagogique())
                : new SessionPedagogique();

        session.setLibelle(libelle);
        session.setCapaciteMax(capaciteMax);
        session.setStatut(statut);

        if (dateDebut != null && !dateDebut.isEmpty()) {
            session.setDateDebut(java.time.LocalDate.parse(dateDebut));
        }

        if (dateFin != null && !dateFin.isEmpty()) {
            session.setDateFin(java.time.LocalDate.parse(dateFin));
        }

        coursRepository.findById(coursId).ifPresent(session::setCours);
        formateurRepository.findById(formateurId).ifPresent(session::setFormateur);

        sessionRepository.save(session);
        redirectAttributes.addFlashAttribute("success", "Session enregistrée avec succès.");
        return "redirect:/admin/sessions";
    }

    @PostMapping("/sessions/{id}/delete")
    public String deleteSession(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (sessionRepository.existsById(id)) {
            sessionRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Session supprimée.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Session introuvable.");
        }
        return "redirect:/admin/sessions";
    }

    @GetMapping("/inscriptions")
    public String listInscriptions(Model model) {
        List<Inscription> inscriptions = inscriptionRepository.findAll();
        model.addAttribute("inscriptions", inscriptions);
        return "admin/inscriptions";
    }

    @GetMapping("/inscriptions/new")
    public String newInscriptionForm(Model model) {
        model.addAttribute("inscription", new Inscription());
        model.addAttribute("etudiants", etudiantRepository.findAll());
        model.addAttribute("sessions", sessionRepository.findAll());
        return "admin/inscription-form";
    }

    @GetMapping("/inscriptions/{id}/edit")
    public String editInscriptionForm(@PathVariable Long id, Model model, RedirectAttributes redirectAttributes) {
        Inscription inscription = inscriptionRepository.findById(id).orElse(null);
        if (inscription == null) {
            redirectAttributes.addFlashAttribute("error", "Inscription introuvable.");
            return "redirect:/admin/inscriptions";
        }
        model.addAttribute("inscription", inscription);
        model.addAttribute("etudiants", etudiantRepository.findAll());
        model.addAttribute("sessions", sessionRepository.findAll());
        return "admin/inscription-form";
    }

    @PostMapping("/inscriptions/save")
    public String saveInscription(
            @RequestParam(required = false) Long id,
            @RequestParam(required = false) String dateInscription,
            @RequestParam(required = false) String statut,
            @RequestParam Long etudiantId,
            @RequestParam Long sessionId,
            RedirectAttributes redirectAttributes) {

        Inscription inscription = (id != null)
                ? inscriptionRepository.findById(id).orElse(new Inscription())
                : new Inscription();

        inscription.setStatut(statut);

        if (dateInscription != null && !dateInscription.isEmpty()) {
            inscription.setDateInscription(java.time.LocalDate.parse(dateInscription));
        }

        etudiantRepository.findById(etudiantId).ifPresent(inscription::setEtudiant);
        sessionRepository.findById(sessionId).ifPresent(inscription::setSession);

        inscriptionRepository.save(inscription);
        redirectAttributes.addFlashAttribute("success", "Inscription enregistrée avec succès.");
        return "redirect:/admin/inscriptions";
    }

    @PostMapping("/inscriptions/{id}/delete")
    public String deleteInscription(@PathVariable Long id, RedirectAttributes redirectAttributes) {
        if (inscriptionRepository.existsById(id)) {
            inscriptionRepository.deleteById(id);
            redirectAttributes.addFlashAttribute("success", "Inscription supprimée.");
        } else {
            redirectAttributes.addFlashAttribute("error", "Inscription introuvable.");
        }
        return "redirect:/admin/inscriptions";
    }
}
