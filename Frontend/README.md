# StudentOS Frontend

StudentOS is the frontend for the Student Management System. It provides a
dashboard, student roster, and student profile views backed by the FastAPI
service in `../Backend`.

The frontend uses only the backend's student fields: `id`, `name`, `age`,
`course`, and `marks`. It does not provide authentication, attendance, fees,
subjects, teachers, or other unsupported data.

## Features

- Live dashboard analytics calculated from student records
- Student search by name and exact course filtering
- Backend pagination and client-side sorting of the current page
- Add, edit, update marks, view, and delete student records
- Responsive table and mobile roster views
- Loading, empty, error, retry, and toast feedback states
- Light and dark themes with persisted preference

## Requirements

- Node.js and npm, or Bun
- The FastAPI backend running locally

## Install and Run

From this `Frontend` directory, install dependencies with either npm or Bun:

```powershell
npm install
npm run dev
```

Or:

```powershell
bun install
bun run dev
```

Vite prints the local frontend URL when it starts. The backend should be
running separately from the `Backend` directory:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn student_api.main:app --reload
```

The backend runs at `http://127.0.0.1:8000` by default. Its CORS configuration
allows frontend requests from ports configured for `localhost:8080` and
`127.0.0.1:8080`. If the browser reports a CORS error, run the frontend on an
allowed origin or update the backend allowlist in `Backend/student_api/main.py`.

## Environment

The API base URL is configured with `VITE_API_URL`. A local `.env` file is
already provided with this default:

```env
VITE_API_URL=http://127.0.0.1:8000
```

For another backend host, create or update `.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

Vite exposes only variables prefixed with `VITE_` to browser code. Restart the
development server after changing environment variables.

## Application Routes

| Path | View | Purpose |
| --- | --- | --- |
| `/` | Dashboard | Cohort totals, average marks, top performer, course and performance charts |
| `/students` | Student roster | Search, filter, paginate, sort, and manage student records |
| `/students/:studentId` | Student profile | View a student's five fields and performance actions |

## API Integration

API calls are centralized in `src/services/api.ts` and
`src/services/students.ts`. TanStack Query hooks in `src/hooks/use-students.ts`
handle fetching, caching, mutations, invalidation, and notifications.

The frontend calls these backend endpoints:

| Method | Endpoint | Used for |
| --- | --- | --- |
| `GET` | `/` | Backend health check |
| `GET` | `/students` | List, search, filter, and paginate students |
| `GET` | `/students/{student_id}` | Fetch one student |
| `POST` | `/students` | Create a student |
| `PUT` | `/students/{student_id}` | Replace student details |
| `PATCH` | `/students/{student_id}/marks` | Update marks from 0 to 100 |
| `DELETE` | `/students/{student_id}` | Delete a student; expects `204 No Content` |

The dashboard requests up to 100 students and calculates its analytics in the
browser. Since the API does not return a total count, roster pagination treats
a full page as an indication that another page may exist.

## Project Structure

```text
Frontend/
  package.json              # Scripts and dependencies
  vite.config.ts            # Vite/TanStack configuration
  src/
    routes/                 # TanStack file-based route pages
    layouts/                # Shared application shell and navigation
    components/
      students/             # Student-specific UI and dialogs
      common/               # Loading, empty, and error states
      ui/                   # Reusable Radix/shadcn-style primitives
    services/               # Axios API client and student operations
    hooks/                  # React Query and utility hooks
    utils/                  # Student analytics and formatting helpers
    lib/                    # Theme and application utilities
    styles.css              # Tailwind tokens and global styles
```

## Scripts

```text
npm run dev          Start the Vite development server
npm run build        Create a production build
npm run build:dev    Create a development-mode build
npm run preview      Preview the production build locally
npm run lint         Run ESLint
npm run format       Format files with Prettier
```

There is currently no automated frontend test script in `package.json`.

## Main Technologies

- React 19 and React DOM
- Vite 8 with TanStack Start configuration
- TanStack Router for file-based routing
- TanStack Query for server state
- Axios for HTTP requests
- Tailwind CSS 4
- Radix UI primitives and reusable UI components
- Recharts for dashboard visualizations
- React Hook Form and Zod for form handling and validation
- Lucide React for icons
