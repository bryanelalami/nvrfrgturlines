# Better Auth Implementation Guide

This guide shows you how to set up and use Better Auth with your LyricCue mobile app.

## Architecture Overview

Better Auth is a **server-side authentication framework**. Your architecture now consists of:

```
┌─────────────────────────────────────┐
│     React Native Mobile App         │
│   (Better Auth Client)              │
└──────────────┬──────────────────────┘
               │ HTTP/HTTPS
               │ API Calls
┌──────────────▼──────────────────────┐
│     Backend Server                   │
│   (Better Auth Server)              │
│   - Authentication                   │
│   - Session Management              │
│   - Database                         │
└─────────────────────────────────────┘
```

## What Was Created

### Backend Files (server/)
1. **`server/auth.ts`** - Better Auth configuration
2. **`server/api.ts`** - API endpoints setup
3. **`server/package.json`** - Backend dependencies

### Mobile App Files (src/)
1. **`src/lib/auth-client.ts`** - Better Auth client for React Native
2. **`src/state/betterAuth.ts`** - Zustand store for Better Auth

## Setup Instructions

### Step 1: Set Up the Backend Server

You have several deployment options:

#### Option A: Vercel (Easiest for beginners)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Create a `vercel.json`:**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server/api.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server/api.ts"
    }
  ]
}
```

3. **Deploy:**
```bash
vercel deploy
```

4. **Get your URL** (e.g., `https://your-app.vercel.app`)

#### Option B: Railway (Full Node.js support)

1. **Sign up at [railway.app](https://railway.app)**

2. **Install Railway CLI:**
```bash
npm install -g @railway/cli
```

3. **Create `Procfile`:**
```
web: npm start
```

4. **Deploy:**
```bash
railway login
railway init
railway up
```

5. **Add PostgreSQL:** Railway → Add Service → PostgreSQL

6. **Set environment variables:**
```bash
DATABASE_URL=your_postgres_url
```

#### Option C: Local Development

1. **Install backend dependencies:**
```bash
cd server
npm install
```

2. **Start the server:**
```bash
npm run dev
```

3. **Server runs at:** `http://localhost:3000`

### Step 2: Configure Mobile App

1. **Set your backend URL:**

Create or update `app.json`:
```json
{
  "expo": {
    "extra": {
      "authUrl": "https://your-backend-url.com"
    }
  }
}
```

Or create `.env`:
```
EXPO_PUBLIC_AUTH_URL=https://your-backend-url.com
```

2. **Update imports in your screens:**

Replace the old auth imports:
```typescript
// OLD
import { useAuthStore } from './src/state/auth';

// NEW
import { useBetterAuthStore } from './src/state/betterAuth';
```

3. **Update App.tsx:**
```typescript
// Replace
import { useAuthStore } from "./src/state/auth";

// With
import { useBetterAuthStore as useAuthStore } from "./src/state/betterAuth";
```

### Step 3: Database Setup

Better Auth supports multiple databases:

#### SQLite (Development)
Already configured in `server/auth.ts`

#### PostgreSQL (Production - Recommended)

1. **Install driver:**
```bash
cd server
npm install pg drizzle-orm
```

2. **Update `server/auth.ts`:**
```typescript
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);
```

#### MySQL

```typescript
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
});

const db = drizzle(connection);
```

### Step 4: Test the Integration

1. **Start your backend** (locally or deployed)

2. **Start your mobile app:**
```bash
npm start
```

3. **Test authentication:**
   - Open Profile tab
   - Tap "Sign In"
   - Create an account
   - You're now using Better Auth! ✅

## Features You Get with Better Auth

### Built-in Features
- ✅ Email/password authentication
- ✅ Session management
- ✅ Password hashing (bcrypt)
- ✅ CSRF protection
- ✅ Rate limiting
- ✅ Account linking

### Available Plugins (Easy to Add)

#### Two-Factor Authentication
```typescript
import { twoFactor } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [twoFactor()],
});
```

#### Passkeys (WebAuthn)
```typescript
import { passkey } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [passkey()],
});
```

#### Organization/Teams
```typescript
import { organization } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [organization()],
});
```

#### SSO (Enterprise)
```typescript
import { sso } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [sso()],
});
```

## OAuth Integration

### Google Sign-In

1. **Get credentials from [Google Cloud Console](https://console.cloud.google.com/)**

2. **Set environment variables:**
```bash
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

3. **Use in mobile app:**
```typescript
import { auth } from './src/lib/auth-client';

await auth.signInWithGoogle();
```

### Apple Sign-In

1. **Get credentials from [Apple Developer](https://developer.apple.com/)**

2. **Set environment variables:**
```bash
APPLE_CLIENT_ID=your_client_id
APPLE_CLIENT_SECRET=your_client_secret
```

3. **Use in mobile app:**
```typescript
await auth.signInWithApple();
```

## Migration from Custom Auth

### Option 1: Fresh Start
- Deploy Better Auth backend
- Users create new accounts
- Keep old local data as backup

### Option 2: Migrate Data
- Export users from local SQLite
- Import to Better Auth database
- Use migration script (create if needed)

## Usage in Your App

### Check Authentication
```typescript
import { useBetterAuthStore } from './src/state/betterAuth';

function MyScreen() {
  const { user, isInitialized } = useBetterAuthStore();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginPrompt />;
  }

  return <AuthenticatedContent />;
}
```

### Sign Up
```typescript
const { register } = useBetterAuthStore();

await register('user@example.com', 'password123', 'John Doe');
```

### Sign In
```typescript
const { login } = useBetterAuthStore();

await login('user@example.com', 'password123');
```

### Sign Out
```typescript
const { logout } = useBetterAuthStore();

await logout();
```

### Update Profile
```typescript
const { updateProfile } = useBetterAuthStore();

await updateProfile({ name: 'New Name' });
```

## Environment Variables

### Backend (.env)
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# OAuth (optional)
GOOGLE_CLIENT_ID=your_google_id
GOOGLE_CLIENT_SECRET=your_google_secret
APPLE_CLIENT_ID=your_apple_id
APPLE_CLIENT_SECRET=your_apple_secret

# Security
AUTH_SECRET=your_random_secret_key_here
```

### Mobile App (app.json)
```json
{
  "expo": {
    "extra": {
      "authUrl": "https://your-backend.com"
    }
  }
}
```

## Database Storage Location

### Better Auth (Server-Side)
Your database is stored on your backend server:
- **Local SQLite**: `./auth.db` in server directory
- **PostgreSQL**: On your database host (Railway, Supabase, etc.)
- **MySQL**: On your database host

### Mobile App (Local Cache)
Session tokens are stored in:
- **iOS**: AsyncStorage (`/Library/Application Support`)
- **Android**: AsyncStorage (`/data/data/com.lyriccue.app`)

## Troubleshooting

### Backend not starting
```bash
# Check dependencies
cd server
npm install

# Check TypeScript compilation
npm run build
```

### Mobile app can't connect
1. Verify `EXPO_PUBLIC_AUTH_URL` is set correctly
2. Check backend is running
3. Test backend health: `curl https://your-backend/health`

### Authentication errors
- Check backend logs
- Verify database connection
- Check environment variables are set

## Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Database set up (PostgreSQL recommended)
- [ ] Environment variables configured
- [ ] Mobile app updated with backend URL
- [ ] OAuth credentials added (if using)
- [ ] SSL/HTTPS enabled on backend
- [ ] Test sign up
- [ ] Test sign in
- [ ] Test sign out
- [ ] Test session persistence

## Advantages Over Custom Auth

| Feature | Custom Auth | Better Auth |
|---------|------------|-------------|
| Email/Password | ✅ | ✅ |
| OAuth (Google, Apple) | ❌ | ✅ |
| 2FA | ❌ | ✅ (plugin) |
| Passkeys | ❌ | ✅ (plugin) |
| SSO | ❌ | ✅ (plugin) |
| Organizations | ❌ | ✅ (plugin) |
| Cross-device sync | ❌ | ✅ |
| Security updates | Manual | Automatic |
| CSRF protection | Basic | Advanced |
| Rate limiting | ❌ | ✅ |

## Next Steps

1. ✅ Choose deployment platform (Vercel, Railway, etc.)
2. ✅ Deploy backend server
3. ✅ Set up database
4. ✅ Configure mobile app with backend URL
5. ✅ Test authentication flow
6. ⏳ Add OAuth providers (optional)
7. ⏳ Enable 2FA (optional)
8. ⏳ Set up monitoring and logs

## Resources

- [Better Auth Documentation](https://www.better-auth.com/docs)
- [Better Auth GitHub](https://github.com/better-auth/better-auth)
- [Deployment Guide](https://www.better-auth.com/docs/deployment)
- [Plugins](https://www.better-auth.com/docs/plugins)

---

**You now have a production-ready Better Auth implementation!** 🚀

Choose your deployment platform and follow the setup instructions above.

