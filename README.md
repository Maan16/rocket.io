# Accessible Exam Platform 🎓

An accessible online examination platform for disabled students in Pakistan — built for blind students, students with amputations, and other disabilities — removing the need for a human scribe.

## Features

- **Text-to-Speech**: Questions and instructions read aloud via browser TTS
- **Speech-to-Text**: Answer questions by speaking — microphone input with confirmation
- **Voice MCQ Selection**: Say "Option A", "B", "C", "D" to select answers
- **Keyboard-Only Navigation**: Full exam navigation without a mouse
- **WCAG 2.1 AA Accessible**: ARIA labels, semantic HTML, focus management
- **High Contrast Mode**: Black background / white text toggle
- **Adjustable Font Size**: 12px to 28px text size control
- **Extra Time Support**: Configurable extra time % per student disability profile
- **Auto-Read Questions**: Automatically reads each question when navigated to
- **Webcam Proctoring**: Webcam monitoring with periodic snapshots
- **Event Logging**: Tab switches, window blur, copy/paste attempts logged
- **Auto-Submit**: Exam auto-submits when timer expires
- **Role-based Access**: Admin, Teacher, Student, Proctor roles
- **MCQ Auto-grading**: MCQ answers graded instantly
- **Manual Grading**: Teachers can mark short/long answer questions
- **Result Export**: Download results as CSV

## Project Structure

```
accessible-exam-platform/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database models
│   │   └── seed.js             # Demo data seeding
│   └── src/
│       ├── controllers/        # Business logic
│       ├── middleware/         # Auth, validation, error handling
│       ├── routes/             # Express routes
│       └── index.js            # App entry point
└── frontend/
    └── src/
        ├── components/
        │   ├── accessibility/  # SpeechButton
        │   ├── exam/           # ExamTimer, MCQOptions, VoiceAnswerInput
        │   ├── proctoring/     # WebcamMonitor
        │   └── ui/             # Navbar, LoadingScreen
        ├── context/            # AuthContext, AccessibilityContext
        ├── hooks/              # useSpeechToText, useProctoring, useExamTimer
        ├── pages/              # All page components
        └── services/           # API client (axios)
```

## Setup Instructions

### Prerequisites

- Node.js >= 18
- PostgreSQL (or Docker for database)
- Google Chrome (for speech recognition)

### 1. Clone and install

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database URL and secrets
```

### 3. Set up database

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
node prisma/seed.js   # Creates demo accounts
```

### 4. Start backend

```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

### 5. Start frontend

```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

### 6. Open the app

Navigate to [http://localhost:5173](http://localhost:5173)

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@examplatform.pk | Admin@1234 |
| Teacher | teacher@examplatform.pk | Teacher@1234 |
| Student (Blind) | student.blind@examplatform.pk | Student@1234 |
| Student (Amputee) | student.amputee@examplatform.pk | Student@1234 |

## Accessibility Notes

- **Screen readers**: Fully tested with ARIA landmarks, live regions, and role attributes
- **Keyboard navigation**: Tab order is logical; all interactive elements are focusable
- **Skip link**: "Skip to main content" link at the top of every page
- **Focus management**: Modals trap focus; new page sections announce via `aria-live`
- **Color contrast**: All text meets WCAG AA 4.5:1 ratio minimum
- **Touch targets**: All buttons are minimum 44×44px per WCAG 2.5.5

## API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh access token |
| GET | /api/users/me | Get current user |
| PUT | /api/users/me/accessibility | Update accessibility profile |
| POST | /api/exams | Create exam (teacher/admin) |
| GET | /api/exams | List exams |
| POST | /api/exams/:id/publish | Publish exam |
| POST | /api/exams/:id/assign | Assign to students |
| GET | /api/student/exams | Student's assigned exams |
| POST | /api/submissions/start | Start exam |
| POST | /api/submissions/:id/answers | Save answer |
| POST | /api/submissions/:id/submit | Submit exam |
| POST | /api/proctoring/log | Log proctoring event |
| GET | /api/exams/:examId/results | Get exam results |
| GET | /api/exams/:examId/results/export | Export CSV |

## Browser Requirements

- **Speech-to-Text**: Google Chrome (uses webkitSpeechRecognition)
- **Text-to-Speech**: All modern browsers
- **Webcam**: Chrome, Firefox, Edge with HTTPS or localhost

## Security Features

- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens (15 min) + rotating refresh tokens (7 days)
- Role-based access control on all routes
- Input validation on all API endpoints
- Rate limiting (300 req/15min global, 20 req/15min for auth)
- Students cannot access other students' submissions
- Exam access blocked before startTime or after endTime
- Prevents re-submission after final submit

## Future Roadmap

- Urdu language TTS support
- AI-based face detection proctoring
- Live invigilator panel with WebRTC
- Voice command navigation ("next question", "submit")
- Braille display compatibility
- Offline exam mode (PWA)
- University LMS integration
- Mobile app (React Native)
