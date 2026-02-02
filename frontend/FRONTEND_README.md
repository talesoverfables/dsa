# RVCE Dean Student Affairs Portal - Frontend

A Next.js frontend for the AI-powered grievance management system with role-based access control.

## Features

### Student Features
- ✅ Register and login with @rvce.edu.in email
- ✅ Submit new grievances (title, description, category)
- ✅ View personal grievance history with status tracking
- ✅ Real-time status updates (submitted → assigned → resolved)

### Faculty Features
- ✅ View assigned grievances
- ✅ Update grievance status
- ✅ Mark grievances as resolved

### Admin/Dean Features
- ✅ View all grievances with filtering
- ✅ Assign grievances to faculty members
- ✅ Reject grievances with reason
- ✅ View analytics dashboard:
  - Total grievances count
  - Status breakdown (submitted, assigned, resolved)
  - Resolution rate percentage

## Tech Stack

- **Framework:** Next.js 16 with TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **Authentication:** Supabase Auth
- **API Client:** Axios
- **Database:** Supabase (PostgreSQL)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Get these from your Supabase project settings.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
frontend/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Home page
│   ├── login/             # Login page
│   ├── signup/            # Registration page
│   ├── student/
│   │   └── dashboard/     # Student dashboard
│   ├── faculty/
│   │   └── dashboard/     # Faculty dashboard
│   ├── admin/
│   │   └── dashboard/     # Admin/Dean dashboard
│   └── layout.tsx         # Root layout with navbar
├── components/            # Reusable React components
│   ├── Navbar.tsx        # Navigation bar
│   └── AuthGuard.tsx     # Protected route wrapper
├── lib/
│   ├── api.ts            # Axios API client & endpoints
│   ├── auth-store.ts     # Zustand auth state management
│   └── supabase.ts       # Supabase client initialization
└── public/               # Static assets
```

## API Integration

The frontend communicates with the FastAPI backend at `http://localhost:8000`. All API endpoints are defined in `lib/api.ts`.

### Authentication Flow

1. **Signup:** User creates account with @rvce.edu.in email
2. **Login:** User logs in, receives JWT token from Supabase
3. **Token Storage:** Token stored in localStorage and browser memory
4. **Authenticated Requests:** All API calls include `Authorization: Bearer <token>` header

### Role Detection

Roles are determined by email format and database records:
- **Student:** `name.branch+year@rvce.edu.in` (e.g., `nehap.cs23@rvce.edu.in`)
- **Faculty:** `name@rvce.edu.in` (e.g., `john@rvce.edu.in`)
- **Dean/Admin:** `dean.studentaffairs@rvce.edu.in`, `dean.academics@rvce.edu.in`

## Pages Overview

### Home Page (`/`)
- Displays portal information
- Links to login/signup or dashboards

### Auth Pages
- **Login** (`/login`): Email and password authentication
- **Signup** (`/signup`): New student registration with validation

### Student Dashboard (`/student/dashboard`)
- Submit new grievances
- View all personal grievances
- Status tracking (submitted, assigned, resolved)

### Faculty Dashboard (`/faculty/dashboard`)
- View grievances assigned to them
- Filter by status
- Mark grievances as resolved

### Admin Dashboard (`/admin/dashboard`)
- Analytics cards showing:
  - Total grievances
  - Grievances by status
  - Resolution rate
- Table of all grievances
- Assign grievances to faculty
- Reject grievances with reason

## Features Implemented

- ✅ Complete authentication flow
- ✅ Role-based access control (RBAC)
- ✅ Protected routes with AuthGuard
- ✅ Student grievance submission and tracking
- ✅ Faculty grievance assignment and resolution
- ✅ Admin analytics and management
- ✅ Responsive Tailwind CSS design
- ✅ Error handling and loading states
- ✅ Toast/alert notifications for feedback

## Future Enhancements

- [ ] Email notifications for grievance updates
- [ ] AI-powered auto-categorization
- [ ] Grievance clustering/grouping by similarity
- [ ] Document uploads with grievances
- [ ] Comments/notes on grievances
- [ ] Export reports to PDF/CSV
- [ ] Activity logs and audit trails
- [ ] Mobile-responsive mobile app
- [ ] Real-time notifications (WebSocket)

## Building for Production

```bash
npm run build
npm start
```

## Troubleshooting

### "Authorization header missing" error
- Check that `.env.local` is properly configured
- Verify token is being saved in localStorage
- Clear localStorage and login again

### API connection errors
- Ensure backend is running on `http://localhost:8000`
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify CORS is enabled in backend

### Email validation errors
- Student emails must follow: `name.branch+year@rvce.edu.in`
- Example: `nehap.cs23@rvce.edu.in`
- Faculty emails: `name@rvce.edu.in`

## Support

For issues or questions, please refer to the backend documentation or contact the development team.
