# Training Center Management - Full Stack Application

## Architecture Overview

This project consists of:
- **Backend**: Spring Boot REST API (Port 8084)
- **Frontend**: React + Vite + TypeScript (Port 8080)

## Setup Instructions

### Backend Setup (Spring Boot)

1. **Start the Backend Server**
   ```bash
   # Navigate to project root
   cd c:\Dev\Spring\springboot_project\training-center-management
   
   # Run with Maven
   ./mvnw spring-boot:run
   
   # Or on Windows
   mvnw.cmd spring-boot:run
   ```
   
   The backend will start on: `http://localhost:8084`

2. **Backend API Endpoints**
   All REST endpoints are prefixed with `/api`:
   - Students: `/api/etudiants`
   - Trainers: `/api/formateurs`
   - Courses: `/api/cours`
   - Enrollments: `/api/inscriptions`
   - Grades: `/api/notes`
   - Sessions: `/api/sessions`
   - Schedules: `/api/emplois`
   - Groups: `/api/groupes`
   - Specialties: `/api/specialites`
   - Seances: `/api/seances`

### Frontend Setup (React)

1. **Install Dependencies**
   ```bash
   cd lovable-frontstage-main
   npm install
   ```

2. **Start the Development Server**
   ```bash
   npm run dev
   ```
   
   The frontend will start on: `http://localhost:8080`

## Frontend-Backend Integration

### 1. CORS Configuration
The backend is configured to accept requests from the frontend via the `CorsConfig.java` file:
- Location: `src/main/java/com/trainingcenter/config/CorsConfig.java`
- Allows all origins, methods, and headers for development

### 2. API Proxy
Vite is configured to proxy API requests:
- Configuration: `lovable-frontstage-main/vite.config.ts`
- All requests to `/api/*` are forwarded to `http://localhost:8084`

### 3. Environment Variables
Environment files configure the API base URL:
- `.env.development`: `VITE_API_BASE_URL=http://localhost:8084`
- `.env.production`: Update with production URL when deploying

### 4. API Service Layer
A centralized API service is available at `src/lib/api.ts`:

```typescript
import { api } from '@/lib/api';

// Example: Fetch all students
const students = await api.students.getAll();

// Example: Create a new student
const newStudent = await api.students.create({
  nom: "Doe",
  prenom: "John",
  email: "john.doe@example.com"
});

// Example: Update a student
await api.students.update(1, { email: "newemail@example.com" });

// Example: Delete a student
await api.students.delete(1);
```

### 5. Type Definitions
TypeScript types for backend entities are in `src/lib/types.ts`:
```typescript
import { Student, Course, Trainer } from '@/lib/types';
```

## Using the API in React Components

### Example: Fetching Data with useEffect

```typescript
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Student } from '@/lib/types';

function StudentsList() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStudents() {
      try {
        setLoading(true);
        const data = await api.students.getAll();
        setStudents(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchStudents();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <ul>
      {students.map(student => (
        <li key={student.id}>
          {student.prenom} {student.nom} - {student.email}
        </li>
      ))}
    </ul>
  );
}
```

### Example: Creating Data

```typescript
import { api } from '@/lib/api';
import { toast } from '@/hooks/use-toast';

async function handleCreateStudent(formData: any) {
  try {
    const newStudent = await api.students.create({
      nom: formData.lastName,
      prenom: formData.firstName,
      email: formData.email,
      telephone: formData.phone,
      dateNaissance: formData.birthDate,
    });
    
    toast({
      title: "Success",
      description: "Student created successfully!",
    });
    
    return newStudent;
  } catch (error) {
    toast({
      title: "Error",
      description: "Failed to create student",
      variant: "destructive",
    });
    throw error;
  }
}
```

### Example: Using React Query (Recommended)

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

function StudentsPage() {
  const queryClient = useQueryClient();
  
  // Fetch data
  const { data: students, isLoading } = useQuery({
    queryKey: ['students'],
    queryFn: () => api.students.getAll(),
  });
  
  // Create mutation
  const createMutation = useMutation({
    mutationFn: (newStudent: any) => api.students.create(newStudent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({ title: "Student created!" });
    },
  });
  
  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.students.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast({ title: "Student deleted!" });
    },
  });
  
  return (
    // Your component JSX
  );
}
```

## Running Both Servers

1. **Terminal 1 - Backend**:
   ```bash
   cd c:\Dev\Spring\springboot_project\training-center-management
   mvnw.cmd spring-boot:run
   ```

2. **Terminal 2 - Frontend**:
   ```bash
   cd lovable-frontstage-main
   npm run dev
   ```

3. **Access the Application**:
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:8084
   - API Docs (if Swagger added): http://localhost:8084/swagger-ui.html

## Troubleshooting

### CORS Errors
If you see CORS errors:
1. Ensure backend is running on port 8084
2. Check `CorsConfig.java` is present
3. Restart the backend server

### Connection Refused
If frontend can't connect to backend:
1. Verify backend is running: `curl http://localhost:8084/api/etudiants`
2. Check `vite.config.ts` proxy configuration
3. Check `.env.development` file exists

### Port Already in Use
If ports are already in use:
- Backend: Change `server.port` in `application.properties`
- Frontend: Change port in `vite.config.ts` and `.env` files

## API Testing

You can test the API directly using:

### cURL
```bash
# Get all students
curl http://localhost:8084/api/etudiants

# Create a student
curl -X POST http://localhost:8084/api/etudiants \
  -H "Content-Type: application/json" \
  -d '{"nom":"Doe","prenom":"John","email":"john@example.com"}'
```

### Postman
Import the base URL: `http://localhost:8084`

### Browser DevTools
Open http://localhost:8080, then in console:
```javascript
fetch('/api/etudiants').then(r => r.json()).then(console.log)
```

## Production Deployment

### Backend
1. Build: `mvnw.cmd clean package`
2. Run: `java -jar target/training-center-management-0.0.1-SNAPSHOT.jar`

### Frontend
1. Update `.env.production` with production API URL
2. Build: `npm run build`
3. Deploy the `dist/` folder to your hosting service

### Environment Variables for Production
- Update CORS origins in `CorsConfig.java` to your production domain
- Update `VITE_API_BASE_URL` in `.env.production`
- Configure proper authentication and security

## Next Steps

1. **Add Authentication**: Implement JWT-based authentication
2. **Add API Documentation**: Integrate Swagger/OpenAPI
3. **Error Handling**: Improve error handling and user feedback
4. **Loading States**: Add proper loading indicators
5. **Form Validation**: Add comprehensive form validation
6. **Testing**: Add unit and integration tests
7. **Security**: Implement proper security measures for production
