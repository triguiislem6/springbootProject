package com.trainingcenter.training_center_management.controller;

import com.trainingcenter.security.JwtUtil;
import com.trainingcenter.training_center_management.dto.AuthResponse;
import com.trainingcenter.training_center_management.dto.LoginRequest;
import com.trainingcenter.training_center_management.dto.RegisterRequest;
import com.trainingcenter.training_center_management.entity.Administrateur;
import com.trainingcenter.training_center_management.entity.Etudiant;
import com.trainingcenter.training_center_management.entity.Formateur;
import com.trainingcenter.training_center_management.enums.Role;
import com.trainingcenter.training_center_management.repository.AdministrateurRepository;
import com.trainingcenter.training_center_management.repository.EtudiantRepository;
import com.trainingcenter.training_center_management.repository.FormateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private EtudiantRepository etudiantRepository;

    @Autowired
    private FormateurRepository formateurRepository;

    @Autowired
    private AdministrateurRepository administrateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest registerRequest) {
        try {
            // Vérifier si l'email existe déjà
            if (etudiantRepository.findByEmail(registerRequest.getEmail()) != null ||
                    formateurRepository.findByEmail(registerRequest.getEmail()).isPresent() ||
                    administrateurRepository.findByEmail(registerRequest.getEmail()) != null) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Cet email est déjà utilisé");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
            }

            // Generate JWT token
            String token;
            AuthResponse response;

            // Créer l'utilisateur selon le rôle
            switch (registerRequest.getRole()) {
                case ETUDIANT:
                    Etudiant etudiant = new Etudiant();
                    etudiant.setEmail(registerRequest.getEmail());
                    etudiant.setMotPasse(passwordEncoder.encode(registerRequest.getMotPasse())); // Encrypt password
                    etudiant.setNom(registerRequest.getNom());
                    etudiant.setPrenom(registerRequest.getPrenom());
                    etudiant.setTelephone(registerRequest.getTelephone());
                    etudiant.setAdresse(registerRequest.getAdresse());

                    // Date de naissance
                    if (registerRequest.getDateNaissance() != null && !registerRequest.getDateNaissance().isEmpty()) {
                        etudiant.setDateNaissance(LocalDate.parse(registerRequest.getDateNaissance()));
                    }
                    etudiant.setDateInscription(LocalDate.now());

                    etudiant = etudiantRepository.save(etudiant);

                    // Generate JWT token
                    token = jwtUtil.generateToken(etudiant.getEmail(), Role.ETUDIANT.name(), etudiant.getId());

                    response = new AuthResponse(
                            etudiant.getId(),
                            etudiant.getEmail(),
                            etudiant.getNom(),
                            etudiant.getPrenom(),
                            Role.ETUDIANT,
                            token);
                    break;

                case FORMATEUR:
                    System.out.println("=== FORMATEUR REGISTRATION ===");
                    System.out.println("Email: " + registerRequest.getEmail());
                    System.out.println("Plain password: " + registerRequest.getMotPasse());
                    String encodedPassword = passwordEncoder.encode(registerRequest.getMotPasse());
                    System.out.println("Encoded password: " + encodedPassword);

                    Formateur formateur = new Formateur();
                    formateur.setEmail(registerRequest.getEmail());
                    formateur.setMotPasse(encodedPassword); // Encrypt password
                    formateur.setNom(registerRequest.getNom());
                    formateur.setPrenom(registerRequest.getPrenom());
                    formateur.setTelephone(registerRequest.getTelephone());
                    formateur.setAdresse(registerRequest.getAdresse());
                    formateur.setSpecialite(registerRequest.getSpecialite());
                    formateur.setDateEmbauche(LocalDate.now());

                    formateur = formateurRepository.save(formateur);
                    System.out.println("Formateur saved with ID: " + formateur.getId());

                    // Generate JWT token
                    token = jwtUtil.generateToken(formateur.getEmail(), Role.FORMATEUR.name(), formateur.getId());

                    response = new AuthResponse(
                            formateur.getId(),
                            formateur.getEmail(),
                            formateur.getNom(),
                            formateur.getPrenom(),
                            Role.FORMATEUR,
                            token);
                    break;

                case ADMINISTRATEUR:
                    Administrateur admin = new Administrateur();
                    admin.setEmail(registerRequest.getEmail());
                    admin.setMotPasse(passwordEncoder.encode(registerRequest.getMotPasse())); // Encrypt password
                    admin.setNom(registerRequest.getNom());
                    admin.setPrenom(registerRequest.getPrenom());
                    admin.setTelephone(registerRequest.getTelephone());
                    admin.setAdresse(registerRequest.getAdresse());

                    admin = administrateurRepository.save(admin);

                    // Generate JWT token
                    token = jwtUtil.generateToken(admin.getEmail(), Role.ADMINISTRATEUR.name(), admin.getId());

                    response = new AuthResponse(
                            admin.getId(),
                            admin.getEmail(),
                            admin.getNom(),
                            admin.getPrenom(),
                            Role.ADMINISTRATEUR,
                            token);
                    break;

                default:
                    Map<String, String> error = new HashMap<>();
                    error.put("message", "Rôle invalide");
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de l'inscription: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            String email = loginRequest.getEmail();
            String motPasse = loginRequest.getMotPasse();

            System.out.println("=== LOGIN ATTEMPT ===");
            System.out.println("Email: " + email);
            System.out.println("Password received: " + motPasse);

            // Chercher d'abord dans les étudiants
            Etudiant etudiant = etudiantRepository.findByEmail(email);
            if (etudiant != null) {
                System.out.println("Found ETUDIANT with email: " + email);
                System.out.println("Stored password hash: " + etudiant.getMotPasse());
                boolean matches = passwordEncoder.matches(motPasse, etudiant.getMotPasse());
                System.out.println("Password matches: " + matches);
                if (matches) {
                    String token = jwtUtil.generateToken(etudiant.getEmail(), Role.ETUDIANT.name(), etudiant.getId());
                    AuthResponse response = new AuthResponse(
                            etudiant.getId(),
                            etudiant.getEmail(),
                            etudiant.getNom(),
                            etudiant.getPrenom(),
                            Role.ETUDIANT,
                            token);
                    return ResponseEntity.ok(response);
                }
            }

            // Chercher dans les formateurs
            Formateur formateur = formateurRepository.findByEmail(email).orElse(null);
            if (formateur != null) {
                System.out.println("Found FORMATEUR with email: " + email);
                System.out.println("Stored password hash: " + formateur.getMotPasse());
                boolean matches = passwordEncoder.matches(motPasse, formateur.getMotPasse());
                System.out.println("Password matches: " + matches);
                if (matches) {
                    String token = jwtUtil.generateToken(formateur.getEmail(), Role.FORMATEUR.name(),
                            formateur.getId());
                    AuthResponse response = new AuthResponse(
                            formateur.getId(),
                            formateur.getEmail(),
                            formateur.getNom(),
                            formateur.getPrenom(),
                            Role.FORMATEUR,
                            token);
                    return ResponseEntity.ok(response);
                }
            }

            // Chercher dans les administrateurs
            Administrateur admin = administrateurRepository.findByEmail(email);
            if (admin != null) {
                System.out.println("Found ADMINISTRATEUR with email: " + email);
                System.out.println("Stored password hash: " + admin.getMotPasse());
                boolean matches = passwordEncoder.matches(motPasse, admin.getMotPasse());
                System.out.println("Password matches: " + matches);
                if (matches) {
                    String token = jwtUtil.generateToken(admin.getEmail(), Role.ADMINISTRATEUR.name(), admin.getId());
                    AuthResponse response = new AuthResponse(
                            admin.getId(),
                            admin.getEmail(),
                            admin.getNom(),
                            admin.getPrenom(),
                            Role.ADMINISTRATEUR,
                            token);
                    return ResponseEntity.ok(response);
                }
            }

            // Aucun utilisateur trouvé
            System.out.println("Login failed: User not found or password incorrect");
            Map<String, String> error = new HashMap<>();
            error.put("message", "Email ou mot de passe incorrect");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);

        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Erreur lors de la connexion: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "Token d'authentification manquant"));
            }

            String token = authHeader.substring(7);
            String email = jwtUtil.extractEmail(token);
            String role = jwtUtil.extractRole(token);
            Long userId = jwtUtil.extractUserId(token);

            if (!jwtUtil.validateToken(token, email)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "Token invalide ou expiré"));
            }

            // Find user based on role
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("userId", userId);
            userInfo.put("email", email);
            userInfo.put("role", role);

            if ("ETUDIANT".equals(role)) {
                Etudiant etudiant = etudiantRepository.findByEmail(email);
                if (etudiant != null) {
                    userInfo.put("nom", etudiant.getNom());
                    userInfo.put("prenom", etudiant.getPrenom());
                }
            } else if ("FORMATEUR".equals(role)) {
                Formateur formateur = formateurRepository.findByEmail(email).orElse(null);
                if (formateur != null) {
                    userInfo.put("nom", formateur.getNom());
                    userInfo.put("prenom", formateur.getPrenom());
                }
            } else if ("ADMINISTRATEUR".equals(role)) {
                Administrateur admin = administrateurRepository.findByEmail(email);
                if (admin != null) {
                    userInfo.put("nom", admin.getNom());
                    userInfo.put("prenom", admin.getPrenom());
                }
            }

            return ResponseEntity.ok(userInfo);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message",
                            "Erreur lors de la récupération des informations utilisateur: " + e.getMessage()));
        }
    }
}
