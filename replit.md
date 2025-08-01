# Cruise Comparison Website

## Overview

This is a full-stack cruise comparison and booking platform built with React and Express. The application allows users to search for cruises, compare different options, and view detailed information about cruise lines and destinations. It features a modern, responsive design with a Korean user interface focused on cruise travel planning.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom ocean-themed color palette and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints for cruise data, destinations, and bookings
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Request Handling**: JSON-based API with error handling middleware
- **Development Server**: Hot reload support with Vite integration

### Database Design
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: Well-defined tables for cruise lines, destinations, cruises, and bookings
- **Migrations**: Drizzle-kit for database schema management
- **Current State**: Mock data implementation ready for PostgreSQL migration

### Key Features
- **Search & Filter System**: Multi-criteria cruise search with price, duration, and cruise line filters
- **Cruise Comparison**: Side-by-side comparison table for multiple cruises
- **Review System**: Comprehensive cruise review pages with rating distribution, filtering, and Korean reviews
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Booking System**: Customer booking functionality with form validation
- **Korean Localization**: Korean language interface with appropriate formatting
- **Dynamic Images**: Cruise line-specific images based on company names

### Component Architecture
- **Modular Design**: Reusable UI components following single responsibility principle
- **Custom Hooks**: React hooks for mobile detection and toast notifications
- **Form Handling**: React Hook Form with Zod validation
- **Loading States**: Skeleton components and proper loading indicators

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **@tanstack/react-query**: Server state management and caching
- **react-hook-form**: Form handling and validation
- **zod**: Runtime type validation and schema definition

### UI & Styling
- **@radix-ui/***: Comprehensive primitive component library
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

### Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production
- **vite**: Frontend build tool and development server
- **@replit/vite-plugin-***: Replit-specific development plugins

### Additional Libraries
- **wouter**: Minimalist router for React applications
- **date-fns**: Date manipulation and formatting
- **cmdk**: Command menu component
- **embla-carousel-react**: Carousel/slider component