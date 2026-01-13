import { Student, Trainer, Course, Enrollment, Grade, Session } from '@/types';

export const mockStudents: Student[] = [
  {
    id: '1',
    matricule: 'STU001',
    firstName: 'Ahmed',
    lastName: 'Ben Ali',
    email: 'ahmed.benali@iit.tn',
    enrollmentDate: '2024-09-15',
    group: 'TP1',
    specialty: 'Informatique',
  },
  {
    id: '2',
    matricule: 'STU002',
    firstName: 'Fatma',
    lastName: 'Trabelsi',
    email: 'fatma.trabelsi@iit.tn',
    enrollmentDate: '2024-09-15',
    group: 'TP1',
    specialty: 'Informatique',
  },
  {
    id: '3',
    matricule: 'STU003',
    firstName: 'Mohamed',
    lastName: 'Gharbi',
    email: 'mohamed.gharbi@iit.tn',
    enrollmentDate: '2024-09-16',
    group: 'TP2',
    specialty: 'Réseaux',
  },
  {
    id: '4',
    matricule: 'STU004',
    firstName: 'Sarra',
    lastName: 'Hammami',
    email: 'sarra.hammami@iit.tn',
    enrollmentDate: '2024-09-16',
    group: 'TP2',
    specialty: 'Intelligence Artificielle',
  },
  {
    id: '5',
    matricule: 'STU005',
    firstName: 'Youssef',
    lastName: 'Mansour',
    email: 'youssef.mansour@iit.tn',
    enrollmentDate: '2024-09-17',
    group: 'TP1',
    specialty: 'Informatique',
  },
];

export const mockTrainers: Trainer[] = [
  {
    id: '1',
    firstName: 'Mohamed',
    lastName: 'Zayani',
    specialty: 'Spring Framework',
    email: 'mohamed.zayani@iit.tn',
  },
  {
    id: '2',
    firstName: 'Leila',
    lastName: 'Bouazizi',
    specialty: 'Intelligence Artificielle',
    email: 'leila.bouazizi@iit.tn',
  },
  {
    id: '3',
    firstName: 'Karim',
    lastName: 'Mejri',
    specialty: 'Réseaux et Sécurité',
    email: 'karim.mejri@iit.tn',
  },
];

export const mockCourses: Course[] = [
  {
    id: '1',
    code: 'SPRING101',
    title: 'Architectures Logicielles - Spring Boot',
    description: 'Introduction au framework Spring Boot et aux architectures logicielles modernes.',
    trainerId: '1',
    enrolledStudents: ['1', '2', '5'],
  },
  {
    id: '2',
    code: 'AI201',
    title: 'Machine Learning Fondamentaux',
    description: 'Concepts de base du Machine Learning et algorithmes fondamentaux.',
    trainerId: '2',
    enrolledStudents: ['3', '4'],
  },
  {
    id: '3',
    code: 'NET301',
    title: 'Sécurité des Réseaux',
    description: 'Protocoles de sécurité et protection des infrastructures réseau.',
    trainerId: '3',
    enrolledStudents: ['1', '3'],
  },
];

export const mockEnrollments: Enrollment[] = [
  { id: '1', studentId: '1', courseId: '1', enrollmentDate: '2024-10-01' },
  { id: '2', studentId: '2', courseId: '1', enrollmentDate: '2024-10-01' },
  { id: '3', studentId: '5', courseId: '1', enrollmentDate: '2024-10-02' },
  { id: '4', studentId: '3', courseId: '2', enrollmentDate: '2024-10-01' },
  { id: '5', studentId: '4', courseId: '2', enrollmentDate: '2024-10-01' },
  { id: '6', studentId: '1', courseId: '3', enrollmentDate: '2024-10-03' },
  { id: '7', studentId: '3', courseId: '3', enrollmentDate: '2024-10-03' },
];

export const mockGrades: Grade[] = [
  { id: '1', value: 16.5, studentId: '1', courseId: '1' },
  { id: '2', value: 14.0, studentId: '2', courseId: '1' },
  { id: '3', value: 18.0, studentId: '5', courseId: '1' },
  { id: '4', value: 15.5, studentId: '3', courseId: '2' },
  { id: '5', value: 17.0, studentId: '4', courseId: '2' },
  { id: '6', value: 13.5, studentId: '1', courseId: '3' },
  { id: '7', value: 16.0, studentId: '3', courseId: '3' },
];

export const mockSessions: Session[] = [
  { id: '1', courseId: '1', date: '2024-12-30', startTime: '09:00', endTime: '12:00', room: 'Salle A1' },
  { id: '2', courseId: '1', date: '2025-01-02', startTime: '09:00', endTime: '12:00', room: 'Salle A1' },
  { id: '3', courseId: '2', date: '2024-12-30', startTime: '14:00', endTime: '17:00', room: 'Labo IA' },
  { id: '4', courseId: '3', date: '2025-01-03', startTime: '09:00', endTime: '12:00', room: 'Salle B2' },
];

// Dashboard stats
export const dashboardStats = {
  totalStudents: mockStudents.length,
  totalTrainers: mockTrainers.length,
  totalCourses: mockCourses.length,
  totalEnrollments: mockEnrollments.length,
  averageGrade: (mockGrades.reduce((sum, g) => sum + g.value, 0) / mockGrades.length).toFixed(1),
  upcomingSessions: mockSessions.filter(s => new Date(s.date) >= new Date()).length,
};
