// Backend Entity Types

export interface Student {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  dateNaissance?: string;
  adresse?: string;
  dateInscription?: string;
  matricule?: string;
  groupe?: Group;
  specialite?: Specialty;
}

export interface Trainer {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  specialite?: string;
  dateEmbauche?: string;
}

export interface Course {
  id: number;
  titre: string;
  description?: string;
  duree?: number;
  niveau?: string;
  tarif?: number;
}

export interface Enrollment {
  id: number;
  etudiantId: number;
  sessionId: number;
  dateInscription: string;
  statut?: string;
  etudiant?: Student;
  session?: Session;
}

export interface Note {
  id: number;
  valeur: number;
  type?: string;
  dateEvaluation?: string;
  inscription?: Enrollment;
}

export interface Session {
  id: number;
  libelle?: string;
  coursId: number;
  cours?: Course;
  formateurId: number;
  formateur?: Trainer;
  dateDebut: string;
  dateFin: string;
  capaciteMax?: number;
  statut?: string;
}

// Alias for SessionPedagogique (same as Session in backend)
export type SessionPedagogique = Session;

export interface Schedule {
  id: number;
  sessionId: number;
  jourSemaine: string;
  heureDebut: string;
  heureFin: string;
  salle?: string;
}

export interface Group {
  id: number;
  nom: string;
  description?: string;
  capaciteMax?: number;
}

export interface Specialty {
  id: number;
  nom: string;
  description?: string;
}

export interface Seance {
  id: number;
  sessionId: number;
  date: string;
  heureDebut: string;
  heureFin: string;
  sujet?: string;
  salle?: string;
}
