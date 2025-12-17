# Authentication & Database Guide

This guide explains how to use the authentication and database features in the LyricCue mobile app.

## Overview

The app now includes:
- **SQLite Database** with Drizzle ORM for local data persistence
- **User Authentication** with email/password
- **Secure Session Management** using Expo SecureStore
- **Data Sync** capabilities for user projects and scripts
- **Zustand State Management** for auth state

## Architecture

### Database Schema

The app uses SQLite with the following tables:

1. **users** - User accounts and profiles
2. **sessions** - Active user sessions
3. **accounts** - Authentication credentials
4. **projects** - User projects
5. **scripts** - Teleprompter scripts
6. **user_preferences** - App preferences per user
7. **verification_tokens** - Email verification (future use)

### File Structure

```
src/
├── db/
│   ├── schema.ts          # Database schema definitions
│   └── client.ts          # Database client and initialization
├── services/
│   ├── authService.ts     # Authentication logic
│   └── databaseService.ts # Database operations
├── state/
│   └── auth.ts            # Auth state management (Zustand)
└── screens/
    ├── AuthScreen.tsx     # Login/signup UI
    └── ProfileScreen.tsx  # User profile with auth info
```

## Usage

### 1. Authentication

#### Sign Up

```typescript
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { register, isLoading, error } = useAuthStore();

  const handleSignUp = async () => {
    try {
      await register('user@example.com', 'password123', 'John Doe');
      // User is now logged in
    } catch (error) {
      console.error('Sign up failed:', error);
    }
  };
}
```

#### Sign In

```typescript
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { login, isLoading, error } = useAuthStore();

  const handleSignIn = async () => {
    try {
      await login('user@example.com', 'password123');
      // User is now logged in
    } catch (error) {
      console.error('Sign in failed:', error);
    }
  };
}
```

#### Sign Out

```typescript
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { logout } = useAuthStore();

  const handleSignOut = async () => {
    try {
      await logout();
      // User is now logged out
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };
}
```

#### Check Auth State

```typescript
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { user, session, isInitialized } = useAuthStore();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginPrompt />;
  }

  return <AuthenticatedContent user={user} />;
}
```

### 2. Database Operations

#### Projects

```typescript
import { projectService } from './src/services/databaseService';
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { user } = useAuthStore();

  // Create a project
  const createProject = async () => {
    if (!user) return;
    
    const projectId = await projectService.create(
      user.id,
      'My Video Project',
      'A description of my project',
      'folder-id-optional'
    );
  };

  // Get all projects
  const getProjects = async () => {
    if (!user) return;
    
    const projects = await projectService.getAll(user.id);
    console.log('Projects:', projects);
  };

  // Update a project
  const updateProject = async (projectId: string) => {
    if (!user) return;
    
    await projectService.update(projectId, user.id, {
      name: 'Updated Project Name',
      description: 'Updated description'
    });
  };

  // Delete a project
  const deleteProject = async (projectId: string) => {
    if (!user) return;
    
    await projectService.delete(projectId, user.id);
  };
}
```

#### Scripts

```typescript
import { scriptService } from './src/services/databaseService';
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { user } = useAuthStore();

  // Create a script
  const createScript = async () => {
    if (!user) return;
    
    const scriptId = await scriptService.create(
      user.id,
      'Script content here...',
      'My Script Title',
      'project-id-optional',
      { readingSpeed: 180, tone: 'professional' } // metadata
    );
  };

  // Get all scripts
  const getScripts = async () => {
    if (!user) return;
    
    const scripts = await scriptService.getAll(user.id);
    console.log('Scripts:', scripts);
  };

  // Get scripts for a project
  const getProjectScripts = async (projectId: string) => {
    if (!user) return;
    
    const scripts = await scriptService.getByProject(user.id, projectId);
    console.log('Project scripts:', scripts);
  };

  // Update a script
  const updateScript = async (scriptId: string) => {
    if (!user) return;
    
    await scriptService.update(scriptId, user.id, {
      content: 'Updated script content',
      title: 'Updated Title',
      metadata: { readingSpeed: 200 }
    });
  };

  // Delete a script
  const deleteScript = async (scriptId: string) => {
    if (!user) return;
    
    await scriptService.delete(scriptId, user.id);
  };
}
```

#### User Preferences

```typescript
import { preferencesService } from './src/services/databaseService';
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { user } = useAuthStore();

  // Get preferences
  const getPreferences = async () => {
    if (!user) return;
    
    const prefs = await preferencesService.get(user.id);
    console.log('Preferences:', prefs);
  };

  // Save preferences
  const savePreferences = async () => {
    if (!user) return;
    
    await preferencesService.upsert(user.id, {
      colorScheme: 'dark',
      readingSpeed: 180,
      defaultTone: 'professional',
      notificationsEnabled: true,
      preferences: {
        customSetting1: 'value1',
        customSetting2: 'value2'
      }
    });
  };
}
```

### 3. Data Synchronization

When a user logs in, you can sync their local data to the database:

```typescript
import { syncLocalDataToDatabase } from './src/services/databaseService';
import { useAuthStore } from './src/state/auth';
import { useLibraryStore } from './src/state/library';

async function syncAfterLogin() {
  const { user } = useAuthStore.getState();
  const { scripts, projects } = useLibraryStore.getState();

  if (!user) return;

  // Convert local data to database format
  const localData = {
    scripts: Object.values(scripts).map(s => ({
      content: s.script,
      title: s.id,
      metadata: s.metadata
    })),
    projects: [], // Add your projects here
    preferences: {
      colorScheme: 'dark',
      readingSpeed: 180
    }
  };

  await syncLocalDataToDatabase(user.id, localData);
}
```

## Security

### Password Hashing

Passwords are hashed using SHA-256 with a secret salt. In production, make sure to set a strong secret:

```bash
# .env or app.json
EXPO_PUBLIC_AUTH_SECRET=your-very-secure-random-string-here
```

### Session Storage

Session IDs are stored securely using Expo SecureStore, which uses:
- **iOS**: Keychain Services
- **Android**: EncryptedSharedPreferences

### Session Expiration

Sessions expire after 30 days. Users will need to log in again after expiration.

## Authentication Guards

To protect routes that require authentication:

```typescript
import { useAuthStore } from './src/state/auth';
import { useEffect } from 'react';

function ProtectedScreen({ navigation }) {
  const { user, isInitialized } = useAuthStore();

  useEffect(() => {
    if (isInitialized && !user) {
      // Redirect to auth screen if not logged in
      navigation.navigate('Auth');
    }
  }, [user, isInitialized, navigation]);

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return <YourProtectedContent />;
}
```

## Database Management

### Initialize Database

The database is automatically initialized when the app starts (in `App.tsx`). You can also manually initialize:

```typescript
import { initializeDatabase } from './src/db/client';

await initializeDatabase();
```

### Clear Database (Development Only)

```typescript
import { clearDatabase } from './src/db/client';

await clearDatabase();
```

### Direct Database Access

For advanced queries, you can use Drizzle ORM directly:

```typescript
import { db } from './src/db/client';
import { projects, scripts } from './src/db/schema';
import { eq, and, desc, like } from 'drizzle-orm';

// Example: Search scripts by content
const searchResults = await db
  .select()
  .from(scripts)
  .where(
    and(
      eq(scripts.userId, userId),
      like(scripts.content, '%search term%')
    )
  )
  .orderBy(desc(scripts.createdAt));
```

## Best Practices

1. **Always check if user is logged in** before performing database operations
2. **Use the provided services** (`projectService`, `scriptService`, etc.) instead of direct DB access
3. **Handle errors gracefully** - show user-friendly messages
4. **Sync local data** when user logs in for the first time
5. **Clear sensitive data** when user logs out
6. **Test auth flows** on both iOS and Android

## Troubleshooting

### Database not initializing

Check console logs for errors. Common issues:
- SQLite permissions on device
- Schema migration errors

### Session not persisting

- Check SecureStore permissions
- Verify session expiration logic
- Check for errors in console

### Authentication errors

- Verify email format
- Check password length (minimum 6 characters)
- Look for error messages in auth state

## Future Enhancements

Potential improvements:

1. **OAuth Integration** - Add Google, Apple, Facebook login
2. **Email Verification** - Verify user emails
3. **Password Reset** - Add forgot password flow
4. **Biometric Auth** - Add Face ID / Touch ID
5. **Cloud Sync** - Sync data across devices via backend
6. **Offline Mode** - Better offline support with sync queue
7. **Multi-device Sessions** - Manage sessions across devices

## API Reference

See the following files for detailed API documentation:

- `src/services/authService.ts` - Authentication functions
- `src/services/databaseService.ts` - Database operations
- `src/state/auth.ts` - Auth state management
- `src/db/schema.ts` - Database schema

## Support

For issues or questions, check:
1. Console logs for error messages
2. This documentation
3. Source code comments
4. Drizzle ORM documentation: https://orm.drizzle.team/
5. Expo SecureStore docs: https://docs.expo.dev/versions/latest/sdk/securestore/

