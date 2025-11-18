# DataOps and Workflows

A full-stack workflow management application built with React, Vite, and Express. This application provides tools for managing data workflows, entity matching, diagram parsing, and workflow visualization.

## Features

- **Workflow Management**: Create, edit, and manage data workflows
- **Entity Matching**: ML-powered entity matching workflows
- **Diagram Parsing**: Parse and analyze P&ID diagrams
- **Workflow Visualization**: Interactive workflow editor with React Flow
- **Data Management**: Comprehensive data management tools
- **Chart Generation**: Create and manage charts and dashboards

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript
- **UI Components**: Radix UI, Tailwind CSS
- **Workflow Editor**: React Flow
- **Backend**: Express.js (local) / Vercel Serverless Functions (production)
- **State Management**: React Context, TanStack Query
- **Package Manager**: pnpm

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (or npm)

### Installation

```bash
# Install dependencies
pnpm install
# or
npm install
```

### Local Development

```bash
# Start development server (includes both frontend and backend)
pnpm dev
# or
npm run dev

# The application will be available at http://localhost:8080
```

The local development setup includes:
- React frontend with hot reload
- Express backend with API routes
- Full workflow functionality
- File-based data storage

### Build

```bash
# Build for production
pnpm build
# or
npm run build

# This builds both client and server
pnpm build:client  # Build client only
pnpm build:server  # Build server only
```

## Deployment

### Vercel Deployment

This project is configured for deployment on Vercel:

1. **Connect to GitHub**: Push this repository to GitHub
2. **Import to Vercel**: 
   - Go to [vercel.com](https://vercel.com)
   - Click "Add New..." → "Project"
   - Import your GitHub repository
3. **Auto-detection**: Vercel will automatically detect the configuration from `vercel.json`
4. **Deploy**: Click "Deploy"

The deployment uses:
- **Build Command**: `npm run build:client`
- **Output Directory**: `dist/spa`
- **API Routes**: Handled by serverless functions in `/api`

### Configuration Files

- `vercel.json` - Vercel deployment configuration
- `api/index.ts` - Serverless function for API routes
- `.gitignore` - Files to ignore during deployment

## API Routes

The application supports the following API routes:

- `GET /api/ping` - Health check
- `GET /api/demo` - Demo endpoint
- `GET /api/workflows` - List all workflows
- `POST /api/workflows` - Create a new workflow
- `GET /api/workflows/:id` - Get a specific workflow
- `PUT /api/workflows/:id` - Update a workflow
- `DELETE /api/workflows/:id` - Delete a workflow

## Project Structure

```
DataOps-and-Workflows-main/
├── client/          # React frontend application
│   ├── components/  # React components
│   ├── pages/       # Page components
│   ├── hooks/       # Custom React hooks
│   └── lib/         # Utility functions
├── server/          # Express backend (local development)
│   ├── routes/      # API route handlers
│   └── data/        # Data storage
├── shared/          # Shared types and utilities
├── api/             # Vercel serverless functions
├── public/          # Static assets
└── vercel.json      # Vercel configuration
```

## Development

### Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm build:client` - Build client only
- `pnpm build:server` - Build server only
- `pnpm start` - Start production server (local)
- `pnpm test` - Run tests
- `pnpm typecheck` - Type check TypeScript

## Environment Differences

### Local Development
- Full Express server with file-based storage
- Hot reload for both frontend and backend
- Complete workflow functionality
- Data persists in `server/data/` directory

### Vercel Deployment
- Serverless functions for API routes
- Stateless API responses (no persistent storage)
- Optimized for production performance
- CDN distribution for static assets

## License

Private project

