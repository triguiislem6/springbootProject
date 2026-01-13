# Quick Start Guide - Training Center Management

## 🚀 Getting Started in 3 Steps

### Step 1: Start the Backend (Spring Boot) 

Open a terminal and run:

```bash
cd c:\Dev\Spring\springboot_project\training-center-management
mvnw.cmd spring-boot:run
```

✅ Backend running at: **http://localhost:8084**

Wait for the message: `Started TrainingCenterManagementApplication`

---

### Step 2: Start the Frontend (React)

Open a **new terminal** and run:

```bash
cd lovable-frontstage-main
npm install
npm run dev
```

✅ Frontend running at: **http://localhost:8080**

---

### Step 3: Open the Application

Open your browser and go to: **http://localhost:8080**

---

## 🧪 Test the Connection

### Option 1: Browser DevTools
1. Open http://localhost:8080
2. Press `F12` to open DevTools
3. Go to Console tab
4. Run: 
```javascript
fetch('/api/etudiants').then(r => r.json()).then(console.log)
```

### Option 2: Direct API Test
Open in browser: http://localhost:8084/api/etudiants

### Option 3: Use the Example Page
The `StudentsExample.tsx` file shows a complete working example with:
- ✅ Fetching data from backend
- ✅ Creating new students
- ✅ Updating students
- ✅ Deleting students

---

## 📁 Key Files Created

### Backend
- **`CorsConfig.java`** - Allows frontend to call backend API

### Frontend
- **`api.ts`** - API service layer for all backend calls
- **`types.ts`** - TypeScript types matching backend entities
- **`.env.development`** - Development environment configuration
- **`.env.production`** - Production environment configuration
- **`vite.config.ts`** - Updated with proxy configuration
- **`StudentsExample.tsx`** - Complete working example

---

## 🔧 Configuration Summary

| Component | Port | Configuration File |
|-----------|------|-------------------|
| Backend API | 8084 | `application.properties` |
| Frontend | 8080 | `vite.config.ts` |
| CORS | All origins | `CorsConfig.java` |
| API Proxy | `/api` → 8084 | `vite.config.ts` |

---

## 💡 Using the API in Your Components

```typescript
import { api } from '@/lib/api';

// Get all students
const students = await api.students.getAll();

// Create a student
const newStudent = await api.students.create({
  nom: "Dupont",
  prenom: "Marie",
  email: "marie@example.com"
});

// Update a student
await api.students.update(1, { email: "newemail@example.com" });

// Delete a student
await api.students.delete(1);
```

All entities have the same methods: `getAll()`, `getById()`, `create()`, `update()`, `delete()`

Available API services:
- `api.students` - Students (Étudiants)
- `api.trainers` - Trainers (Formateurs)
- `api.courses` - Courses (Cours)
- `api.enrollments` - Enrollments (Inscriptions)
- `api.grades` - Grades (Notes)
- `api.sessions` - Sessions
- `api.schedules` - Schedules (Emplois du temps)
- `api.groups` - Groups (Groupes)
- `api.specialties` - Specialties (Spécialités)
- `api.seances` - Seances

---

## 🐛 Troubleshooting

### "Failed to fetch" error
- ✅ Check backend is running on port 8084
- ✅ Check frontend is running on port 8080
- ✅ Restart both servers

### "CORS error"
- ✅ Verify `CorsConfig.java` exists
- ✅ Restart the backend server

### Port already in use
- Backend: Change port in `application.properties`
- Frontend: Change port in `vite.config.ts`

---

## 📚 Documentation

For detailed information, see: **FRONTEND_BACKEND_INTEGRATION.md**

---

## ✨ Next Steps

1. Replace mock data in other pages (Trainers, Courses, etc.)
2. Add authentication (JWT)
3. Add form validation
4. Add loading states and error handling
5. Implement React Query for better data management

Happy coding! 🎉
