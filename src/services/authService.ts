import { db } from '../db/client';
import { users, sessions, accounts } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

// Constants
const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
const SESSION_KEY = 'user_session_id';

/**
 * Safely get item from SecureStore with error handling
 */
async function safeGetSecureItem(key: string): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    // Handle cases where SecureStore access is not allowed (e.g., app not in foreground)
    console.log('SecureStore access not available:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

/**
 * Safely delete item from SecureStore with error handling
 */
async function safeDeleteSecureItem(key: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.log('SecureStore delete not available:', error instanceof Error ? error.message : 'Unknown error');
  }
}

/**
 * Hash password using SHA256
 */
async function hashPassword(password: string): Promise<string> {
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password + process.env.EXPO_PUBLIC_AUTH_SECRET || 'default-secret-change-in-production'
  );
  return hash;
}

/**
 * Generate a secure random ID
 */
function generateId(): string {
  return Crypto.randomUUID();
}

/**
 * Sign up a new user with email and password
 */
export async function signUp(email: string, password: string, name?: string) {
  try {
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new Error('User with this email already exists');
    }

    // Create user
    const userId = generateId();
    const hashedPassword = await hashPassword(password);

    await db.insert(users).values({
      id: userId,
      email,
      name: name || null,
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create account with password
    const accountId = generateId();
    await db.insert(accounts).values({
      id: accountId,
      userId,
      accountId: userId,
      providerId: 'credential',
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create session
    const sessionId = generateId();
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

    await db.insert(sessions).values({
      id: sessionId,
      userId,
      expiresAt,
      createdAt: new Date(),
    });

    // Store session ID securely
    await SecureStore.setItemAsync(SESSION_KEY, sessionId);

    return {
      user: {
        id: userId,
        email,
        name: name || null,
        emailVerified: false,
      },
      session: {
        id: sessionId,
        expiresAt,
      },
    };
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string) {
  try {
    // Find user by email
    const userResult = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (userResult.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = userResult[0];

    // Find account with password
    const accountResult = await db
      .select()
      .from(accounts)
      .where(
        and(
          eq(accounts.userId, user.id),
          eq(accounts.providerId, 'credential')
        )
      )
      .limit(1);

    if (accountResult.length === 0) {
      throw new Error('Invalid email or password');
    }

    const account = accountResult[0];

    // Verify password
    const hashedPassword = await hashPassword(password);
    if (account.password !== hashedPassword) {
      throw new Error('Invalid email or password');
    }

    // Create new session
    const sessionId = generateId();
    const expiresAt = new Date(Date.now() + SESSION_DURATION);

    await db.insert(sessions).values({
      id: sessionId,
      userId: user.id,
      expiresAt,
      createdAt: new Date(),
    });

    // Store session ID securely
    await SecureStore.setItemAsync(SESSION_KEY, sessionId);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
      },
      session: {
        id: sessionId,
        expiresAt,
      },
    };
  } catch (error) {
    // Log as info instead of error since invalid credentials are expected user behavior
    console.log('Sign in attempt failed:', error instanceof Error ? error.message : 'Unknown error');
    throw error;
  }
}

/**
 * Sign out current user
 */
export async function signOut() {
  try {
    // Get current session (with safe fallback)
    const sessionId = await safeGetSecureItem(SESSION_KEY);

    if (sessionId) {
      // Delete session from database
      await db.delete(sessions).where(eq(sessions.id, sessionId));

      // Remove session from secure storage
      await safeDeleteSecureItem(SESSION_KEY);
    }
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

/**
 * Get current user from stored session
 */
export async function getCurrentUser() {
  try {
    // Get session ID from secure storage (with safe fallback)
    const sessionId = await safeGetSecureItem(SESSION_KEY);

    if (!sessionId) {
      return null;
    }

    // Find session in database
    const sessionResult = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .limit(1);

    if (sessionResult.length === 0) {
      // Session not found, clean up
      await safeDeleteSecureItem(SESSION_KEY);
      return null;
    }

    const session = sessionResult[0];

    // Check if session is expired
    if (session.expiresAt < new Date()) {
      // Session expired, delete it
      await db.delete(sessions).where(eq(sessions.id, sessionId));
      await safeDeleteSecureItem(SESSION_KEY);
      return null;
    }

    // Get user
    const userResult = await db
      .select()
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (userResult.length === 0) {
      return null;
    }

    const user = userResult[0];

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
      },
      session: {
        id: session.id,
        expiresAt: session.expiresAt,
      },
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId: string, data: { name?: string; email?: string }) {
  try {
    await db
      .update(users)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));

    return true;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

/**
 * Delete user account
 */
export async function deleteAccount(userId: string) {
  try {
    // Delete user (cascade will delete related data)
    await db.delete(users).where(eq(users.id, userId));

    // Clear session (with safe fallback)
    await safeDeleteSecureItem(SESSION_KEY);

    return true;
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
}
