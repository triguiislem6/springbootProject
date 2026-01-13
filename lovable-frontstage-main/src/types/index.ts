// Training Center Management Types

export interface Student {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  matricule?: string;
  dateInscription?: string;
  dateNaissance?: string;
  groupeId?: number;
  specialiteId?: number;
  groupe?: Groupe;
  specialite?: Specialite;
}

export interface Groupe {
  id: number;
  code: string;
  nom: string;
  description?: string;
  effectifMax?: number;
}

export interface Specialite {
  id: number;
  code: string;
  nom: string;
  description?: string;
}

export interface Trainer {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  specialite: string;
  dateEmbauche?: string;
}

export interface Course {
  id: string;
  code: string;
  titre: string;
  description: string;
  credits?: number;
  capaciteMax?: number;
  duree?: number;
  niveau?: string;
  tarif?: number;
}

export interface Enrollment {
  id: string;
  studentId: string;
  sessionPedagogiqueId: string;
  enrollmentDate: string;
  statut?: string;
  student?: Student;
  session?: SessionPedagogique;
}

export interface SessionPedagogique {
  id: string;
  libelle: string;
  dateDebut: string;
  dateFin: string;
  capaciteMax?: number;
  statut: string;
  coursId: string;
  formateurId: string;
  cours?: Course;
  formateur?: Trainer;
}

export interface Grade {
  id: string;
  valeur: number;
  inscriptionId: string;
  inscription?: Enrollment;
}

export interface Note {
  id: number;
  valeur: number;
  inscription?: Enrollment;
  etudiant?: Student;
  cours?: Course;
}

export interface Session {
  id: string;
  courseId: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  course?: Course;
}

export type UserRole = 'admin' | 'trainer' | 'student';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}
