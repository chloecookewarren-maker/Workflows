# Deployment Guide

This application supports both local development and Vercel deployment.

## Local Development

To run the application locally with full functionality:

```bash
# Install dependencies
npm install

# Start development server (includes both frontend and backend)
npm run dev

# The application will be available at http://localhost:8080
```

The local development setup includes:
- React frontend with hot reload
- Express backend with API routes
- Full workflow functionality
- File-based data storage

## Vercel Deployment

The application is configured for Vercel deployment with:

- **Frontend**: React SPA built with Vite
- **Backend**: Serverless functions for API routes
- **Routing**: Client-side routing with fallback to index.html

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Vercel will automatically detect the configuration from `vercel.json`
3. The deployment will use:
   - Build command: `npm run build:client`
   - Output directory: `dist/spa`
   - API routes: Handled by serverless functions in `/api`

### Configuration Files

- `vercel.json` - Vercel deployment configuration
- `api/index.ts` - Serverless function for API routes
- `.vercelignore` - Files to ignore during deployment

## API Routes

Both local and Vercel deployments support the same API routes:

- `GET /api/ping` - Health check
- `GET /api/demo` - Demo endpoint
- `GET /api/workflows` - List workflows
- `POST /api/workflows` - Create workflow
- `GET /api/workflows/:id` - Get workflow
- `PUT /api/workflows/:id` - Update workflow
- `DELETE /api/workflows/:id` - Delete workflow

## Differences Between Environments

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

## Troubleshooting

### Vercel 404 Errors
If you see 404 errors on Vercel:
1. Ensure `vercel.json` is properly configured
2. Check that API routes are handled by serverless functions
3. Verify that client-side routing fallback is working

### Local Development Issues
If local development doesn't work:
1. Run `npm install` to ensure dependencies are installed
2. Check that port 8080 is available
3. Verify that the Express server is starting correctly
