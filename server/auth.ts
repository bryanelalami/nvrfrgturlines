/**
 * Better Auth Server Configuration
 * 
 * This file sets up Better Auth for your backend server.
 * Deploy this to a Node.js server (Vercel, Railway, AWS Lambda, etc.)
 */

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";

// Initialize database for server (can use PostgreSQL, MySQL, etc. in production)
const sqlite = new Database("./auth.db");
const db = drizzle(sqlite);

export const auth = betterAuth({
  // Database adapter
  database: drizzleAdapter(db, {
    provider: "sqlite",
  }),
  
  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to true in production
    minPasswordLength: 6,
  },

  // Session configuration
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // Update session every 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutes
    },
  },

  // Account settings
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google", "github", "apple"],
    },
  },

  // User profile fields
  user: {
    additionalFields: {
      displayName: {
        type: "string",
        required: false,
      },
      profilePicture: {
        type: "string",
        required: false,
      },
    },
  },

  // Social authentication (optional - add keys in production)
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      enabled: !!process.env.GOOGLE_CLIENT_ID,
    },
    apple: {
      clientId: process.env.APPLE_CLIENT_ID || "",
      clientSecret: process.env.APPLE_CLIENT_SECRET || "",
      enabled: !!process.env.APPLE_CLIENT_ID,
    },
  },

  // Advanced options
  advanced: {
    generateId: () => {
      // Use crypto for secure ID generation
      return crypto.randomUUID();
    },
    crossSubDomainCookies: {
      enabled: false,
    },
  },

  // Plugins (add as needed)
  plugins: [
    // Add plugins like 2FA, passkeys, organization, etc.
    // Example: twoFactor(), passkey(), organization()
  ],
});

// Export types for the client
export type Auth = typeof auth;

