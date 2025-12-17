/**
 * Better Auth API Routes
 * 
 * This sets up the API endpoints for authentication.
 * Use with your preferred framework (Express, Hono, Next.js API routes, etc.)
 */

import { auth } from "./auth";

/**
 * Example with Express
 * 
 * import express from 'express';
 * const app = express();
 * app.use('/api/auth', auth.handler);
 */

/**
 * Example with Hono (lightweight, works great with serverless)
 */
import { Hono } from "hono";

const app = new Hono();

// Mount Better Auth at /api/auth
app.all("/api/auth/*", async (c) => {
  return auth.handler(c.req.raw);
});

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ status: "ok", service: "auth" });
});

// User info endpoint (protected)
app.get("/api/user", async (c) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  return c.json({
    user: session.user,
    session: session.session,
  });
});

export default app;

/**
 * Deploy Options:
 * 
 * 1. Vercel:
 *    - Add this as an API route
 *    - Use Vercel Postgres or Neon for database
 * 
 * 2. Railway:
 *    - Deploy as a standalone service
 *    - Use Railway Postgres
 * 
 * 3. AWS Lambda:
 *    - Use with API Gateway
 *    - Use RDS or DynamoDB
 * 
 * 4. Cloudflare Workers:
 *    - Use with Cloudflare D1
 *    - Lightweight and fast
 */

