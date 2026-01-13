import {
  Student,
  Trainer,
  Course,
  Enrollment,
  Note as Grade,
  Session,
  Schedule,
  Group,
  Specialty,
  Seance,
} from './types';
import { API_BASE_URL } from './config';

// Helper to get auth token
const getAuthToken = (): string | null => {
  const userStr = localStorage.getItem("authUser");
  if (!userStr) return null;
  const user = JSON.parse(userStr);
  return user.token;
};

// Generic fetch wrapper with error handling and authentication
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const token = getAuthToken();
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add Authorization header if token exists
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: defaultHeaders,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Handle authentication errors globally: clear session and redirect to login
      if (response.status === 401) {
        localStorage.removeItem("authUser");
        globalThis.location.href = "/login";
        throw new Error(
          errorData.message || "Session expirée. Veuillez vous reconnecter."
        );
      }

      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
}

// Generic page result type matching Spring Data's Page JSON structure (subset)
export type PageResult<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page index (0-based)
  size: number;
};

// Type for creating entities (without id)
type CreateStudent = Omit<Student, 'id'>;
type CreateTrainer = Omit<Trainer, 'id'>;
type CreateCourse = Omit<Course, 'id'>;
type CreateEnrollment = Omit<Enrollment, 'id'>;
type CreateGrade = Omit<Grade, 'id'>;
type CreateSession = Omit<Session, 'id'>;
type CreateSchedule = Omit<Schedule, 'id'>;
type CreateGroup = Omit<Group, 'id'>;
type CreateSpecialty = Omit<Specialty, 'id'>;
type CreateSeance = Omit<Seance, 'id'>;

// Type for updating entities (partial without id)
type UpdateStudent = Partial<Omit<Student, 'id'>>;
type UpdateTrainer = Partial<Omit<Trainer, 'id'>>;
type UpdateCourse = Partial<Omit<Course, 'id'>>;
type UpdateEnrollment = Partial<Omit<Enrollment, 'id'>>;
type UpdateGrade = Partial<Omit<Grade, 'id'>>;
type UpdateSession = Partial<Omit<Session, 'id'>>;
type UpdateSchedule = Partial<Omit<Schedule, 'id'>>;
type UpdateGroup = Partial<Omit<Group, 'id'>>;
type UpdateSpecialty = Partial<Omit<Specialty, 'id'>>;
type UpdateSeance = Partial<Omit<Seance, 'id'>>;

// API Service methods for each entity
export const api = {
  // Students (Étudiants)
  students: {
    getAll: () => apiRequest<Student[]>('/api/etudiants'),
    getPage: (page: number, size: number) =>
      apiRequest<PageResult<Student>>(
        `/api/etudiants/paginated?page=${page}&size=${size}`
      ),
    getById: (id: number) => apiRequest<Student>(`/api/etudiants/${id}`),
    create: (data: CreateStudent) => apiRequest<Student>('/api/etudiants', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateStudent) => apiRequest<Student>(`/api/etudiants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/etudiants/${id}`, {
      method: 'DELETE',
    }),
    getAverage: (id: number) => apiRequest<{ moyenne: number }>(`/api/etudiants/${id}/moyenne`),
  },

  // Trainers (Formateurs)
  trainers: {
    getAll: () => apiRequest<Trainer[]>('/api/formateurs'),
    getById: (id: number) => apiRequest<Trainer>(`/api/formateurs/${id}`),
    create: (data: CreateTrainer) => apiRequest<Trainer>('/api/formateurs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateTrainer) => apiRequest<Trainer>(`/api/formateurs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/formateurs/${id}`, {
      method: 'DELETE',
    }),
  },

  // Courses (Cours)
  courses: {
    getAll: () => apiRequest<Course[]>('/api/cours'),
    getById: (id: number) => apiRequest<Course>(`/api/cours/${id}`),
    create: (data: CreateCourse) => apiRequest<Course>('/api/cours', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateCourse) => apiRequest<Course>(`/api/cours/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/cours/${id}`, {
      method: 'DELETE',
    }),
  },

  // Enrollments (Inscriptions)
  enrollments: {
    getAll: () => apiRequest<Enrollment[]>('/api/inscriptions'),
    getPage: (page: number, size: number) =>
      apiRequest<PageResult<Enrollment>>(
        `/api/inscriptions/paginated?page=${page}&size=${size}`
      ),
    getById: (id: number) => apiRequest<Enrollment>(`/api/inscriptions/${id}`),
    create: (data: CreateEnrollment) => apiRequest<Enrollment>('/api/inscriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateEnrollment) => apiRequest<Enrollment>(`/api/inscriptions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/inscriptions/${id}`, {
      method: 'DELETE',
    }),
  },

  // Grades (Notes)
  grades: {
    getAll: () => apiRequest<Grade[]>('/api/notes'),
    getPage: (page: number, size: number) =>
      apiRequest<PageResult<Grade>>(
        `/api/notes/paginated?page=${page}&size=${size}`
      ),
    getById: (id: number) => apiRequest<Grade>(`/api/notes/${id}`),
    create: (data: CreateGrade) => apiRequest<Grade>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateGrade) => apiRequest<Grade>(`/api/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/notes/${id}`, {
      method: 'DELETE',
    }),
  },

  // Sessions (Sessions Pédagogiques)
  sessions: {
    getAll: () => apiRequest<Session[]>('/api/sessions'),
    getById: (id: number) => apiRequest<Session>(`/api/sessions/${id}`),
    create: (data: CreateSession) => apiRequest<Session>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateSession) => apiRequest<Session>(`/api/sessions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/sessions/${id}`, {
      method: 'DELETE',
    }),
  },

  // Schedules (Emplois du temps)
  schedules: {
    getAll: () => apiRequest<Schedule[]>('/api/emplois'),
    getById: (id: number) => apiRequest<Schedule>(`/api/emplois/${id}`),
    create: (data: CreateSchedule) => apiRequest<Schedule>('/api/emplois', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateSchedule) => apiRequest<Schedule>(`/api/emplois/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/emplois/${id}`, {
      method: 'DELETE',
    }),
  },

  // Groups (Groupes)
  groups: {
    getAll: () => apiRequest<Group[]>('/api/groupes'),
    getById: (id: number) => apiRequest<Group>(`/api/groupes/${id}`),
    create: (data: CreateGroup) => apiRequest<Group>('/api/groupes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateGroup) => apiRequest<Group>(`/api/groupes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/groupes/${id}`, {
      method: 'DELETE',
    }),
  },

  // Specialties (Spécialités)
  specialties: {
    getAll: () => apiRequest<Specialty[]>('/api/specialites'),
    getById: (id: number) => apiRequest<Specialty>(`/api/specialites/${id}`),
    create: (data: CreateSpecialty) => apiRequest<Specialty>('/api/specialites', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateSpecialty) => apiRequest<Specialty>(`/api/specialites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/specialites/${id}`, {
      method: 'DELETE',
    }),
  },

  // Seances
  seances: {
    getAll: () => apiRequest<Seance[]>('/api/seances'),
    getById: (id: number) => apiRequest<Seance>(`/api/seances/${id}`),
    create: (data: CreateSeance) => apiRequest<Seance>('/api/seances', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateSeance) => apiRequest<Seance>(`/api/seances/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/seances/${id}`, {
      method: 'DELETE',
    }),
  },

  // Groupes (using French model)
  groupes: {
    getAll: () => apiRequest<Group[]>('/api/groupes'),
    getById: (id: number) => apiRequest<Group>(`/api/groupes/${id}`),
    create: (data: CreateGroup) => apiRequest<Group>('/api/groupes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateGroup) => apiRequest<Group>(`/api/groupes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/groupes/${id}`, {
      method: 'DELETE',
    }),
  },

  // Specialites (using French model)
  specialites: {
    getAll: () => apiRequest<Specialty[]>('/api/specialites'),
    getById: (id: number) => apiRequest<Specialty>(`/api/specialites/${id}`),
    create: (data: CreateSpecialty) => apiRequest<Specialty>('/api/specialites', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateSpecialty) => apiRequest<Specialty>(`/api/specialites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/specialites/${id}`, {
      method: 'DELETE',
    }),
  },

  // Sessions Pédagogiques
  sessionsPedagogiques: {
    getAll: () => apiRequest<Session[]>('/api/sessions'),
    getById: (id: number) => apiRequest<Session>(`/api/sessions/${id}`),
    create: (data: CreateSession) => apiRequest<Session>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    update: (id: number, data: UpdateSession) => apiRequest<Session>(`/api/sessions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
    delete: (id: number) => apiRequest<void>(`/api/sessions/${id}`, {
      method: 'DELETE',
    }),
    activate: (id: number) => apiRequest<Session>(`/api/sessions/${id}/activate`, {
      method: 'POST',
    }),
    complete: (id: number) => apiRequest<Session>(`/api/sessions/${id}/complete`, {
      method: 'POST',
    }),
    cancel: (id: number) => apiRequest<Session>(`/api/sessions/${id}/cancel`, {
      method: 'POST',
    }),
  },

  // Dashboard
  dashboard: {
    getStats: () => apiRequest<DashboardStats>('/api/dashboard/stats'),
  },
};

// Dashboard stats type
export interface DashboardStats {
  totalStudents: number;
  totalTrainers: number;
  totalCourses: number;
  totalEnrollments: number;
  activeSessions: number;
  recentEnrollments: number;
  averageGrade: number;
  gradeDistribution: {
    excellent: number;
    good: number;
    passable: number;
    insufficient: number;
  };
}
