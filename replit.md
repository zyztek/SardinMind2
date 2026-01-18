# SARDIN-AI Maritime Intelligence Dashboard

## Full Integration & Production Readiness
This project now represents the complete, merged state of the SARDIN-AI Maritime Intelligence Dashboard, incorporating all advanced tracking, AI analysis, and operational features.

### Core Features
- **Real-time Vessel Tracking**: WebSocket-powered live monitoring.
- **AI Maritime Intelligence**: Predictive fishing zone and fuel optimization.
- **PWA Offline Mode**: Reliable operation in low-connectivity marine environments.
- **Secure Backend**: JWT-authenticated REST and WebSocket services.
- **Production Persistence**: Full PostgreSQL schema with historical data tracking.

### Deployment Status
The application is fully integrated and production-ready. All maritime intelligence models and tracking logics are active.


# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom maritime color palette and typography
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **PWA Support**: Service worker implementation for offline functionality and background sync

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Type Safety**: Full TypeScript implementation across client, server, and shared schemas
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: JWT-based authentication with bcryptjs for password hashing
- **Real-time Communication**: WebSocket implementation for live vessel tracking and system alerts
- **AI Integration**: OpenAI integration for maritime intelligence and fishing zone analysis

## Data Layer
- **Schema Management**: Centralized schema definitions in `/shared/schema.ts` using Drizzle and Zod
- **Database Tables**: Users, vessels, vessel positions, telemetry data, routes, weather data, AI insights, system alerts, and fishing activities
- **Migrations**: Drizzle Kit for database schema migrations
- **Connection**: Neon Database serverless PostgreSQL

## Maritime Data Integration
- **Weather Services**: OpenWeatherMap API integration for marine weather data
- **Vessel Tracking**: Real-time GPS position tracking and telemetry collection
- **AI Services**: Maritime intelligence for fishing zone recommendations and operational insights
- **Background Processing**: Service worker for offline data sync and cached API responses

## Security Architecture
- **Session Management**: Secure session handling with connect-pg-simple
- **Password Security**: bcryptjs for secure password hashing
- **JWT Tokens**: Stateless authentication for API access
- **WebSocket Authentication**: Token-based WebSocket connection verification
- **Environment Variables**: Secure configuration management for API keys and database connections

## Component Architecture
- **Design System**: Maritime-specific component library with consistent spacing, typography, and color schemes
- **Responsive Design**: Mobile-first approach optimized for maritime device usage
- **Theme Support**: Dark/light mode with maritime-grade visibility standards
- **Accessibility**: Full keyboard navigation and screen reader support

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting for primary data storage
- **Drizzle ORM**: Type-safe database operations and schema management

## External APIs
- **OpenWeatherMap**: Marine weather data and forecasting
- **OpenAI**: AI-powered maritime intelligence and analysis

## Authentication & Security
- **JWT**: JSON Web Tokens for stateless authentication
- **bcryptjs**: Secure password hashing
- **connect-pg-simple**: PostgreSQL session store

## Frontend Libraries
- **React**: Core UI framework
- **Radix UI**: Unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **TanStack Query**: Server state management
- **Wouter**: Lightweight routing solution

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking
- **ESBuild**: Fast JavaScript bundler for production
- **PostCSS**: CSS processing with Tailwind

## PWA & Performance
- **Service Worker**: Offline functionality and background sync
- **Web App Manifest**: Native app-like experience
- **Cache Strategies**: Network-first for real-time data, cache-first for static resources