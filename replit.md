# Clock Reading Learning App

## Overview

An interactive educational web application designed to teach children how to read analog clocks. The app presents various clock-reading exercises with three different problem types: matching digital times to analog clocks, reading analog clocks and inputting the time, and drawing clock hands to match a given digital time. Built with a React frontend and Express backend, the application features a child-friendly interface with engaging visual feedback and progressive difficulty levels.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**UI Component System**: Built on shadcn/ui components (Radix UI primitives) with Tailwind CSS for styling. The design system emphasizes child-friendly interactions with large touch targets, rounded corners, and a playful color palette featuring green, orange, and blue color schemes.

**State Management**: React Query (TanStack Query) handles server state and API interactions. Local component state manages UI interactions and problem-solving flows. No global state management library is used, keeping the architecture simple.

**Routing**: Wouter provides lightweight client-side routing. The application is primarily single-page with the main learning interface on the home route.

**Design System**: Typography uses Nunito font family (Google Fonts) for child-friendliness. Layout follows a spacing system based on Tailwind's spacing scale (2, 4, 6, 8, 12, 16 units). Components prioritize accessibility with large text sizes (text-2xl to text-3xl for instructions) and generous padding.

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js.

**API Design**: RESTful API endpoints for problem generation and answer validation. The backend is stateless with in-memory session storage (MemStorage implementation).

**Problem Generation Logic**: Server-side algorithm generates random clock times based on difficulty level:
- "hour": Only exact hours (minutes = 0)
- "half": Either exact hours or half hours (minutes = 0 or 30)
- "fiveMin": Times in 5-minute intervals
- "oneMin": Any minute value (0-59)

**Answer Validation**: Server-side validation compares user answers against correct times, accounting for the 12-hour clock format (hours wrap from 12 to 1).

**Session Management**: Sessions track user progress (score, total attempts, problems, answers) per difficulty and problem type combination. Currently uses in-memory storage with a pluggable storage interface (IStorage) for future database integration.

### Component Architecture

**Problem Types**:
1. **MatchDigitalProblem**: Shows analog clock, user selects from 4 digital time options (multiple choice)
2. **ReadInputProblem**: Shows analog clock, user manually inputs hours and minutes
3. **DrawTimeProblem**: Shows digital time, user drags clock hands to match

**Core Components**:
- **AnalogClock**: Canvas-based clock rendering with optional draggable hands for interactive time setting
- **FeedbackMessage**: Full-screen overlay displaying success/error states with animations
- **DifficultySelector**: Button group for selecting difficulty level
- **ProblemTypeSelector**: Tab-based selector for problem type
- **ScoreDisplay**: Trophy icon with score counter

**Interaction Flow**:
1. User selects difficulty and problem type
2. Frontend requests problem from `/api/problems/generate`
3. Problem renders with appropriate component based on type
4. User submits answer
5. Frontend posts to `/api/problems/check`
6. Feedback displays (success or error with correct answer)
7. User proceeds to next problem

### Data Flow

**API Endpoints**:
- `GET /api/problems/generate?difficulty={difficulty}&type={type}&sessionId={sessionId}`: Returns new problem and session ID
- `POST /api/problems/check`: Accepts `{ problemId, userAnswer, sessionId }`, returns validation result

**Data Schemas**: Shared TypeScript types defined in `shared/schema.ts` using Zod for runtime validation. Types include `TimeValue`, `Problem`, `ProblemAnswer`, `Session`, `DifficultyLevel`, and `ProblemType`.

**Client-Server Contract**: Both client and server import shared schema types, ensuring type safety across the stack. API responses include full problem data and session state updates.

### Styling System

**Tailwind Configuration**: Custom theme extends default Tailwind with:
- Border radius tokens (sm: 3px, md: 6px, lg: 9px)
- CSS variable-based color system supporting light/dark modes
- Custom elevate classes for hover/active states (shadow effects)

**CSS Variables**: Root-level CSS custom properties define semantic color tokens (primary, secondary, destructive, etc.) with HSL color space for easy manipulation.

**Responsive Design**: Mobile-first approach with breakpoint-specific layouts (grid layouts collapse on small screens, clock sizes adjust for mobile viewports).

## External Dependencies

### Frontend Libraries

- **@radix-ui/***: Unstyled, accessible component primitives (accordion, dialog, dropdown, tabs, etc.)
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library (alternative to React Router)
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx** and **tailwind-merge**: Classname manipulation utilities
- **lucide-react**: Icon library
- **react-hook-form** with **@hookform/resolvers**: Form state management and validation

### Backend Libraries

- **express**: Web server framework
- **drizzle-orm** with **drizzle-zod**: ORM and schema validation (currently unused but configured for future PostgreSQL integration via **@neondatabase/serverless**)
- **connect-pg-simple**: PostgreSQL session store (configured but not actively used with current in-memory storage)

### Development Tools

- **vite**: Build tool and dev server with React plugin
- **@replit/vite-plugin-***: Replit-specific development plugins (runtime error overlay, cartographer, dev banner)
- **tsx**: TypeScript execution for development
- **esbuild**: Production bundling for server code
- **postcss** with **autoprefixer**: CSS processing

### Database

**Configured but Not Implemented**: The application has Drizzle ORM configured with PostgreSQL support (`drizzle.config.ts` points to Neon serverless), but currently uses in-memory storage (`MemStorage` class). The schema file (`shared/schema.ts`) defines types but no database tables. Future implementation would migrate from `MemStorage` to a Drizzle-based persistent storage implementation.

### Build and Deployment

**Development**: `npm run dev` starts Vite dev server with HMR for client and tsx watcher for server
**Production Build**: `npm run build` compiles client with Vite and bundles server with esbuild
**Production Start**: `npm start` runs bundled server serving pre-built static assets