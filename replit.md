# replit.md

## Overview

This is a group scheduling/availability coordination application (similar to When2meet or Doodle). Users can create events with multiple possible dates, share links with participants, and participants can submit their availability. The app then helps identify dates when everyone is available.

**Core Features:**
- Create events with title, description, and multiple possible dates
- Share event links with participants
- Participants submit their availability for each date
- View aggregated availability results to find optimal meeting times

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter (lightweight React router)
- **State Management:** TanStack React Query for server state
- **Styling:** Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool:** Vite with custom Replit plugins for development
- **Animations:** Framer Motion for UI transitions
- **Date Handling:** date-fns + react-day-picker for calendar functionality

### Backend Architecture
- **Runtime:** Node.js with Express
- **Language:** TypeScript (ESM modules)
- **API Pattern:** REST endpoints defined in `shared/routes.ts` with Zod validation
- **Build:** esbuild for production bundling with selective dependency bundling

### Data Storage
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM with drizzle-zod for schema validation
- **Schema Location:** `shared/schema.ts` defines tables for `events` and `availabilities`
- **Migrations:** Drizzle Kit with `db:push` command

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Database table definitions and Zod validation schemas
- `routes.ts`: API contract definitions with typed inputs/outputs

### Key Design Decisions

1. **Monorepo Structure:** Client (`client/`), server (`server/`), and shared code (`shared/`) in one repository with path aliases (`@/`, `@shared/`)

2. **Type-Safe API Contract:** API routes defined with Zod schemas in `shared/routes.ts`, enabling type safety across frontend and backend

3. **UUID Event IDs:** Events use UUID primary keys for shareable URLs without exposing sequential IDs

4. **JSONB for Date Arrays:** Possible dates and available dates stored as JSONB arrays of ISO date strings for flexibility

5. **No Authentication:** Events are public and shareable by link - no user accounts required

## External Dependencies

### Database
- **PostgreSQL:** Primary data store, connection via `DATABASE_URL` environment variable
- **connect-pg-simple:** Session storage (available but sessions not currently implemented)

### Frontend Libraries
- **@tanstack/react-query:** Server state management and caching
- **@radix-ui/*:** Accessible UI primitives (full shadcn/ui component set)
- **framer-motion:** Animation library
- **react-day-picker:** Calendar date selection
- **date-fns:** Date formatting and manipulation

### Development Tools
- **Vite:** Development server with HMR
- **@replit/vite-plugin-*:** Replit-specific development enhancements
- **esbuild:** Production bundling for server code
- **drizzle-kit:** Database migration management