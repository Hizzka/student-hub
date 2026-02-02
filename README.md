# 🎓 StudentHub - Student Management System

A modern, full-stack student registration and management system built with React, Laravel, and Firebase Authentication.

![StudentHub Login Screen](./docs/images/login-screen.png)

## ✨ Features

- **🔐 Authentication** - Secure login with Email/Password and Google Sign-In via Firebase
- **📝 Student Management** - Full CRUD operations for student records
- **🔍 AI-Powered Search** - Smart search functionality powered by Google Gemini AI
- **📊 Student Dashboard** - View and manage student information including:
  - Personal details (First Name, Last Name, Email)
  - Academic information (Major, Year, GPA)
  - Enrollment status tracking
- **🎨 Modern UI** - Clean, responsive design with intuitive user experience

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Firebase** - Authentication (Email/Password & Google OAuth)
- **Google Gemini AI** - AI-powered search filtering

### Backend
- **Laravel 12** - PHP framework
- **PHP 8.2+** - Server-side language
- **SQLite** - Lightweight file-based database
- **RESTful API** - API architecture

## 📁 Project Structure

```
student-hub/
├── frontend/                # React frontend application
│   ├── components/          # React components
│   │   ├── Auth.tsx         # Authentication component
│   │   ├── StudentForm.tsx  # Student form component
│   │   └── StudentTable.tsx # Student table component
│   ├── services/            # Service modules
│   │   ├── firebase.ts      # Firebase configuration
│   │   └── geminiService.ts # Gemini AI service
│   ├── App.tsx              # Main application component
│   └── types.ts             # TypeScript type definitions
│
├── backend/                 # Laravel backend application
│   ├── app/
│   │   ├── Http/Controllers/  # API controllers
│   │   └── Models/            # Eloquent models
│   ├── database/
│   │   └── migrations/        # Database migrations
│   ├── routes/
│   │   └── api.php            # API routes
│   └── ...
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **PHP** (v8.2 or higher)
- **Composer** (latest version)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install PHP dependencies:
   ```bash
   composer install
   ```

3. Copy the environment file:
   ```bash
   cp .env.example .env
   ```

4. Generate application key:
   ```bash
   php artisan key:generate
   ```

5. Create the SQLite database file (if it doesn't exist):
   ```bash
   touch database/database.sqlite
   ```

6. Run migrations:
   ```bash
   php artisan migrate
   ```

7. Start the development server:
   ```bash
   php artisan serve
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your Firebase and API configuration:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/firebase/sync` | Sync Firebase user |
| GET | `/api/students` | Get all students |
| POST | `/api/students` | Create new student |
| GET | `/api/students/{id}` | Get student by ID |
| PUT | `/api/students/{id}` | Update student |
| DELETE | `/api/students/{id}` | Delete student |

## 🔧 Environment Variables

### Frontend (.env)
| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Backend API URL |
| `VITE_FIREBASE_*` | Firebase configuration |
| `VITE_GEMINI_API_KEY` | Google Gemini API key |

### Backend (.env)
| Variable | Description |
|----------|-------------|
| `DB_CONNECTION` | Set to `sqlite` |
| `DB_DATABASE` | Path to SQLite file (e.g., `database/database.sqlite`) |
| `APP_KEY` | Application encryption key |

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

© 2024 StudentHub Management System. All rights reserved.
