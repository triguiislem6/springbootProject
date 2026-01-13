classDiagram
    class Etudiant {
        String matricule
        String nom
        String prenom
        String email
        Date dateInscription
    }
    class Formateur {
        Long id
        String nom
        String specialite
        String email
    }
    class Cours {
        String code
        String titre
        String description
    }
    class Inscription {
        Long id
        Date date
    }
    class Note {
        Long id
        Double valeur
    }
    class Groupe {
        Long id
        String nom
    }
    class Specialite {
        Long id
        String nom
    }

    Etudiant "1" -- "*" Inscription : participe
    Etudiant "1" -- "*" Note : reçoit
    Etudiant "*" -- "1" Groupe : appartient
    Etudiant "*" -- "1" Specialite : a
    Formateur "1" -- "*" Cours : enseigne
    Formateur "*" -- "1" Specialite : a
    Cours "1" -- "*" Inscription : concerne
    Cours "1" -- "*" Note : attribue
    Cours "*" -- "1" Formateur : dispensé par
    Cours "*" -- "1" Groupe : destiné à
    Groupe "1" -- "*" Etudiant : regroupe
    Groupe "1" -- "*" Cours : suit
    Specialite "1" -- "*" Etudiant : concerne
    Specialite "1" -- "*" Formateur : concerne
