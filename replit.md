# K-Dance Studio

## Overview

K-Dance Studio is a full-stack web application designed for learning and practicing K-pop choreography. The platform provides AI-powered BPM analysis, section-based video practice, and a comprehensive video management system. Users can upload K-pop dance videos, which are automatically analyzed to detect tempo and generate practice sections, enabling structured learning of choreography.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built with **React 18** and **TypeScript**, utilizing modern React patterns with functional components and hooks. The application uses **Wouter** for lightweight client-side routing and **TanStack Query** for robust server state management and caching. The UI is constructed with **shadcn/ui** components built on **Radix UI** primitives, providing accessible and consistent design patterns. **Tailwind CSS** handles styling with a custom K-pop themed color palette and dark mode support.

### Backend Architecture
The server is built on **Express.js** with **TypeScript** in ESM format. The architecture follows a layered approach with clear separation between routes, services, and data access. Video uploads are handled through **Multer** with file type validation and size limits. The server includes specialized services for BPM analysis using FFmpeg and PeerTube integration for video hosting and management.

### Data Storage Solutions
The application uses **PostgreSQL** as the primary database with **Drizzle ORM** for type-safe database operations and schema management. The database schema includes comprehensive relationships between users, artists, videos, practice sections, and practice sessions. Session management is handled through PostgreSQL-backed sessions using connect-pg-simple.

### Authentication and Authorization
The system implements a mock authentication layer that can be easily replaced with proper OAuth. User roles include regular users and administrators, with role-based access control for admin features like artist and video management. Session-based authentication maintains user state across requests.

### Video Processing Pipeline
Videos undergo automatic processing upon upload, including BPM detection through audio analysis, duration extraction, and automatic generation of practice sections based on musical structure. The system integrates with PeerTube for video hosting, providing embedded video playback and thumbnail generation.

### Real-time Features
The application supports webcam integration for practice sessions, allowing users to record themselves alongside the tutorial videos. Practice sessions are tracked with detailed metrics including duration, playback speed, and section-specific practice data.

## External Dependencies

- **Database**: PostgreSQL with Neon serverless driver for cloud deployment
- **Video Processing**: FFmpeg for audio extraction and analysis
- **Video Hosting**: PeerTube integration for video storage and streaming
- **UI Framework**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS for utility-first styling
- **Build Tools**: Vite for fast development and optimized builds
- **Deployment**: Replit-specific plugins for development environment integration
- **File Upload**: Multer for handling multipart form data and video uploads