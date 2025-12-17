import { db } from '../db/client';
import { projects, scripts, userPreferences } from '../db/schema';
import { eq, and, desc } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';

/**
 * Generate a unique ID
 */
function generateId(): string {
  return Crypto.randomUUID();
}

/**
 * Project Management
 */
export const projectService = {
  /**
   * Create a new project
   */
  async create(userId: string, name: string, description?: string, folderId?: string) {
    const projectId = generateId();
    
    await db.insert(projects).values({
      id: projectId,
      userId,
      name,
      description: description || null,
      folderId: folderId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return projectId;
  },

  /**
   * Get all projects for a user
   */
  async getAll(userId: string) {
    return await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.updatedAt));
  },

  /**
   * Get a single project
   */
  async getById(projectId: string, userId: string) {
    const result = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
      .limit(1);

    return result[0] || null;
  },

  /**
   * Update a project
   */
  async update(projectId: string, userId: string, data: { name?: string; description?: string; folderId?: string }) {
    await db
      .update(projects)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
  },

  /**
   * Delete a project
   */
  async delete(projectId: string, userId: string) {
    await db
      .delete(projects)
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
  },

  /**
   * Get projects by folder
   */
  async getByFolder(userId: string, folderId: string) {
    return await db
      .select()
      .from(projects)
      .where(and(eq(projects.userId, userId), eq(projects.folderId, folderId)))
      .orderBy(desc(projects.updatedAt));
  },
};

/**
 * Script Management
 */
export const scriptService = {
  /**
   * Create a new script
   */
  async create(
    userId: string,
    content: string,
    title?: string,
    projectId?: string,
    metadata?: Record<string, any>
  ) {
    const scriptId = generateId();

    await db.insert(scripts).values({
      id: scriptId,
      userId,
      projectId: projectId || null,
      content,
      title: title || null,
      metadata: metadata ? JSON.stringify(metadata) : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return scriptId;
  },

  /**
   * Get all scripts for a user
   */
  async getAll(userId: string) {
    const results = await db
      .select()
      .from(scripts)
      .where(eq(scripts.userId, userId))
      .orderBy(desc(scripts.updatedAt));

    return results.map((script) => ({
      ...script,
      metadata: script.metadata ? JSON.parse(script.metadata) : null,
    }));
  },

  /**
   * Get a single script
   */
  async getById(scriptId: string, userId: string) {
    const result = await db
      .select()
      .from(scripts)
      .where(and(eq(scripts.id, scriptId), eq(scripts.userId, userId)))
      .limit(1);

    if (!result[0]) return null;

    return {
      ...result[0],
      metadata: result[0].metadata ? JSON.parse(result[0].metadata) : null,
    };
  },

  /**
   * Get scripts by project
   */
  async getByProject(userId: string, projectId: string) {
    const results = await db
      .select()
      .from(scripts)
      .where(and(eq(scripts.userId, userId), eq(scripts.projectId, projectId)))
      .orderBy(desc(scripts.updatedAt));

    return results.map((script) => ({
      ...script,
      metadata: script.metadata ? JSON.parse(script.metadata) : null,
    }));
  },

  /**
   * Update a script
   */
  async update(
    scriptId: string,
    userId: string,
    data: {
      content?: string;
      title?: string;
      projectId?: string;
      metadata?: Record<string, any>;
    }
  ) {
    const updateData: any = {
      ...data,
      updatedAt: new Date(),
    };

    if (data.metadata) {
      updateData.metadata = JSON.stringify(data.metadata);
    }

    await db
      .update(scripts)
      .set(updateData)
      .where(and(eq(scripts.id, scriptId), eq(scripts.userId, userId)));
  },

  /**
   * Delete a script
   */
  async delete(scriptId: string, userId: string) {
    await db
      .delete(scripts)
      .where(and(eq(scripts.id, scriptId), eq(scripts.userId, userId)));
  },
};

/**
 * User Preferences Management
 */
export const preferencesService = {
  /**
   * Get user preferences
   */
  async get(userId: string) {
    const result = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, userId))
      .limit(1);

    if (!result[0]) return null;

    return {
      ...result[0],
      preferences: result[0].preferences ? JSON.parse(result[0].preferences) : null,
    };
  },

  /**
   * Create or update user preferences
   */
  async upsert(
    userId: string,
    data: {
      colorScheme?: string;
      readingSpeed?: number;
      defaultTone?: string;
      notificationsEnabled?: boolean;
      preferences?: Record<string, any>;
    }
  ) {
    const existing = await this.get(userId);

    const updateData: any = {
      ...data,
      updatedAt: new Date(),
    };

    if (data.preferences) {
      updateData.preferences = JSON.stringify(data.preferences);
    }

    if (existing) {
      // Update existing preferences
      await db
        .update(userPreferences)
        .set(updateData)
        .where(eq(userPreferences.userId, userId));
    } else {
      // Create new preferences
      const prefId = generateId();
      await db.insert(userPreferences).values({
        id: prefId,
        userId,
        ...updateData,
        createdAt: new Date(),
      });
    }
  },

  /**
   * Delete user preferences
   */
  async delete(userId: string) {
    await db.delete(userPreferences).where(eq(userPreferences.userId, userId));
  },
};

/**
 * Sync user data from local storage to database
 * This can be called after login to sync existing local data
 */
export async function syncLocalDataToDatabase(userId: string, localData: {
  scripts?: any[];
  projects?: any[];
  preferences?: any;
}) {
  try {
    console.log('🔄 Syncing local data to database...');

    // Sync scripts
    if (localData.scripts && localData.scripts.length > 0) {
      for (const script of localData.scripts) {
        await scriptService.create(
          userId,
          script.content || '',
          script.title,
          script.projectId,
          script.metadata
        );
      }
    }

    // Sync projects
    if (localData.projects && localData.projects.length > 0) {
      for (const project of localData.projects) {
        await projectService.create(
          userId,
          project.name || 'Untitled Project',
          project.description,
          project.folderId
        );
      }
    }

    // Sync preferences
    if (localData.preferences) {
      await preferencesService.upsert(userId, localData.preferences);
    }

    console.log('✅ Local data synced successfully');
  } catch (error) {
    console.error('❌ Error syncing local data:', error);
    throw error;
  }
}

