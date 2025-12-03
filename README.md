# Life Goal Progress Tracker

A beautiful full-stack TypeScript application for tracking life goals and sub-goals with progress bars.

## Features

- ✨ Create and manage goals
- 📊 Add sub-goals with progress tracking (0-100%)
- 🎨 Beautiful, modern UI with smooth animations
- 🔄 Real-time progress updates
- 📱 Responsive design

## Tech Stack

### Backend
- Node.js with Express
- TypeScript
- Prisma ORM with SQLite
- RESTful API

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React icons

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. Install root dependencies:
```bash
npm install
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

4. Set up the database:
```bash
cd ../backend
npm run prisma:generate
npm run prisma:migrate
```

### Running the Application

From the root directory, run both frontend and backend:
```bash
npm run dev
```

Or run them separately:

**Backend** (runs on http://localhost:3001):
```bash
cd backend
npm run dev
```

**Frontend** (runs on http://localhost:3000):
```bash
cd frontend
npm run dev
```

### Building for Production

```bash
npm run build
```

## Project Structure

```
life-goal-progress/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── src/
│       └── index.ts         # Express server
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── api.ts           # API client
│   │   ├── types.ts         # TypeScript types
│   │   └── App.tsx          # Main app component
│   └── ...
└── package.json
```

## API Endpoints

- `GET /api/goals` - Get all goals with sub-goals
- `POST /api/goals` - Create a new goal
- `PUT /api/goals/:id` - Update a goal
- `DELETE /api/goals/:id` - Delete a goal
- `POST /api/goals/:goalId/subgoals` - Create a sub-goal
- `PUT /api/subgoals/:id` - Update a sub-goal
- `DELETE /api/subgoals/:id` - Delete a sub-goal

## License

MIT

