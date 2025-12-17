# Integration Examples

This guide shows how to integrate the authentication and database features with your existing LyricCue app features.

## Example 1: Saving Projects to Database

Update your ProjectsScreen to save projects to the database:

```typescript
// src/screens/ProjectsScreen.tsx
import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../state/auth';
import { projectService } from '../services/databaseService';

export default function ProjectsScreen({ navigation }: any) {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load projects from database when user is logged in
  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  const loadProjects = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const dbProjects = await projectService.getAll(user.id);
      setProjects(dbProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (name: string, description?: string) => {
    if (!user) {
      // Show login prompt
      navigation.navigate('Auth');
      return;
    }

    try {
      const projectId = await projectService.create(
        user.id,
        name,
        description
      );
      
      // Reload projects
      await loadProjects();
      
      // Navigate to project detail
      navigation.navigate('ProjectDetail', { projectId });
    } catch (error) {
      console.error('Error creating project:', error);
      Alert.alert('Error', 'Failed to create project');
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!user) return;

    Alert.alert(
      'Delete Project',
      'Are you sure you want to delete this project?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await projectService.delete(projectId, user.id);
              await loadProjects();
            } catch (error) {
              console.error('Error deleting project:', error);
              Alert.alert('Error', 'Failed to delete project');
            }
          },
        },
      ]
    );
  };

  // If not logged in, show login prompt
  if (!user) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Sign in to access your projects</Text>
        <Button title="Sign In" onPress={() => navigation.navigate('Auth')} />
      </View>
    );
  }

  return (
    <View>
      {/* Your existing UI */}
      <Button title="Create Project" onPress={() => createProject('New Project')} />
      
      {loading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={projects}
          renderItem={({ item }) => (
            <ProjectCard
              project={item}
              onPress={() => navigation.navigate('ProjectDetail', { projectId: item.id })}
              onDelete={() => deleteProject(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}
```

## Example 2: Saving Scripts to Database

Update your script generation to save to the database:

```typescript
// src/screens/InputScreen.tsx or wherever you generate scripts
import { useAuthStore } from '../state/auth';
import { scriptService } from '../services/databaseService';

export default function InputScreen({ onGenerate }: any) {
  const { user } = useAuthStore();

  const handleGenerate = async (input: InputObject) => {
    // Generate script (your existing logic)
    const script = LyricCueProcessor.processText(input);
    
    // Save to database if user is logged in
    if (user) {
      try {
        const scriptId = await scriptService.create(
          user.id,
          JSON.stringify(script), // or script.content
          `Script ${new Date().toLocaleDateString()}`,
          undefined, // projectId (optional)
          {
            readingSpeed: input.reading_speed_wpm,
            tone: input.tone,
            generatedAt: new Date().toISOString(),
          }
        );
        
        console.log('Script saved to database:', scriptId);
      } catch (error) {
        console.error('Error saving script:', error);
        // Don't block the user if save fails
      }
    }

    // Continue with your existing logic
    onGenerate(input);
  };

  return (
    // Your existing UI
    <View>
      <Button title="Generate Script" onPress={handleGenerate} />
    </View>
  );
}
```

## Example 3: Loading User Preferences

Sync user preferences with the database:

```typescript
// src/state/preferences.ts or a new hook
import { useEffect } from 'react';
import { useAuthStore } from './auth';
import { preferencesService } from '../services/databaseService';
import { usePreferencesStore } from './preferences';

export function useSyncPreferences() {
  const { user } = useAuthStore();
  const { colorScheme, setColorScheme } = usePreferencesStore();

  // Load preferences from database when user logs in
  useEffect(() => {
    if (user) {
      loadPreferences();
    }
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    try {
      const prefs = await preferencesService.get(user.id);
      
      if (prefs) {
        // Update local state with database preferences
        if (prefs.colorScheme) {
          setColorScheme(prefs.colorScheme as any);
        }
        // Load other preferences...
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  // Save preferences to database when they change
  const savePreferences = async () => {
    if (!user) return;

    try {
      await preferencesService.upsert(user.id, {
        colorScheme,
        // Add other preferences...
      });
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  };

  return { loadPreferences, savePreferences };
}

// Usage in a component:
function SettingsScreen() {
  const { savePreferences } = useSyncPreferences();
  const { colorScheme, setColorScheme } = usePreferencesStore();

  const handleColorSchemeChange = async (newScheme: string) => {
    setColorScheme(newScheme);
    await savePreferences();
  };

  return (
    // Your settings UI
    <View>
      <Button title="Dark Mode" onPress={() => handleColorSchemeChange('dark')} />
    </View>
  );
}
```

## Example 4: Authentication Guard Hook

Create a reusable hook for protecting screens:

```typescript
// src/hooks/useRequireAuth.ts
import { useEffect } from 'react';
import { useAuthStore } from '../state/auth';
import { useNavigation } from '@react-navigation/native';

export function useRequireAuth() {
  const { user, isInitialized } = useAuthStore();
  const navigation = useNavigation();

  useEffect(() => {
    if (isInitialized && !user) {
      // Redirect to auth screen
      navigation.navigate('Auth' as never);
    }
  }, [user, isInitialized, navigation]);

  return { user, isLoading: !isInitialized };
}

// Usage:
function ProtectedScreen() {
  const { user, isLoading } = useRequireAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return null; // Will redirect in useRequireAuth
  }

  return <YourProtectedContent />;
}
```

## Example 5: Syncing Local Data After Login

Sync existing local data to the database when user logs in:

```typescript
// src/screens/AuthScreen.tsx or App.tsx
import { syncLocalDataToDatabase } from '../services/databaseService';
import { useLibraryStore } from '../state/library';

async function handleLoginSuccess(user: User) {
  // Get local data from your existing stores
  const { scripts, projects } = useLibraryStore.getState();
  const { colorScheme } = usePreferencesStore.getState();

  // Check if user has any local data to sync
  const hasLocalData = Object.keys(scripts).length > 0 || 
                       Object.keys(projects).length > 0;

  if (hasLocalData) {
    Alert.alert(
      'Sync Local Data',
      'Would you like to sync your local data to your account?',
      [
        { text: 'Skip', style: 'cancel' },
        {
          text: 'Sync',
          onPress: async () => {
            try {
              // Convert local data to database format
              const localData = {
                scripts: Object.values(scripts).map(s => ({
                  content: JSON.stringify(s.script),
                  title: s.id,
                  metadata: s.metadata,
                })),
                projects: Object.values(projects).map(p => ({
                  name: p.name,
                  description: p.description,
                  folderId: p.folderId,
                })),
                preferences: {
                  colorScheme,
                },
              };

              await syncLocalDataToDatabase(user.id, localData);
              Alert.alert('Success', 'Your data has been synced!');
            } catch (error) {
              console.error('Error syncing data:', error);
              Alert.alert('Error', 'Failed to sync data');
            }
          },
        },
      ]
    );
  }
}
```

## Example 6: Project Detail with Database

Load and update project details from the database:

```typescript
// src/screens/ProjectDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../state/auth';
import { projectService, scriptService } from '../services/databaseService';

export default function ProjectDetailScreen({ route, navigation }: any) {
  const { projectId } = route.params;
  const { user } = useAuthStore();
  const [project, setProject] = useState(null);
  const [scripts, setScripts] = useState([]);

  useEffect(() => {
    if (user && projectId) {
      loadProjectData();
    }
  }, [user, projectId]);

  const loadProjectData = async () => {
    if (!user) return;

    try {
      // Load project
      const proj = await projectService.getById(projectId, user.id);
      setProject(proj);

      // Load scripts for this project
      const projScripts = await scriptService.getByProject(user.id, projectId);
      setScripts(projScripts);
    } catch (error) {
      console.error('Error loading project:', error);
    }
  };

  const updateProjectName = async (newName: string) => {
    if (!user) return;

    try {
      await projectService.update(projectId, user.id, {
        name: newName,
      });
      await loadProjectData();
    } catch (error) {
      console.error('Error updating project:', error);
    }
  };

  const addScriptToProject = async (scriptContent: string, title: string) => {
    if (!user) return;

    try {
      await scriptService.create(
        user.id,
        scriptContent,
        title,
        projectId
      );
      await loadProjectData();
    } catch (error) {
      console.error('Error adding script:', error);
    }
  };

  return (
    <View>
      {project && (
        <>
          <Text>{project.name}</Text>
          <Text>{project.description}</Text>
          
          <FlatList
            data={scripts}
            renderItem={({ item }) => (
              <ScriptCard script={item} />
            )}
          />
          
          <Button 
            title="Add Script" 
            onPress={() => addScriptToProject('New script content', 'New Script')} 
          />
        </>
      )}
    </View>
  );
}
```

## Example 7: Search Functionality

Add search functionality using the database:

```typescript
// Custom search function
import { db } from '../db/client';
import { scripts } from '../db/schema';
import { eq, and, like } from 'drizzle-orm';

export async function searchScripts(userId: string, query: string) {
  return await db
    .select()
    .from(scripts)
    .where(
      and(
        eq(scripts.userId, userId),
        like(scripts.content, `%${query}%`)
      )
    );
}

// Usage in component:
function SearchScreen() {
  const { user } = useAuthStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    if (!user || !query) return;

    try {
      const searchResults = await searchScripts(user.id, query);
      setResults(searchResults);
    } catch (error) {
      console.error('Error searching:', error);
    }
  };

  return (
    <View>
      <TextInput
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={handleSearch}
        placeholder="Search scripts..."
      />
      <FlatList
        data={results}
        renderItem={({ item }) => <ScriptCard script={item} />}
      />
    </View>
  );
}
```

## Example 8: Offline Support

Handle offline scenarios gracefully:

```typescript
import NetInfo from '@react-native-community/netinfo';

function useOfflineSupport() {
  const [isOnline, setIsOnline] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? true);
    });

    return () => unsubscribe();
  }, []);

  const saveWithOfflineSupport = async (data: any) => {
    // Always save to local database
    if (user) {
      await projectService.create(user.id, data.name, data.description);
    }

    // If online, also sync to backend (future feature)
    if (isOnline) {
      // await syncToBackend(data);
    }
  };

  return { isOnline, saveWithOfflineSupport };
}
```

## Best Practices

1. **Always check if user is logged in** before database operations
2. **Handle errors gracefully** - don't crash the app if DB operation fails
3. **Show loading states** while fetching data
4. **Provide fallbacks** for unauthenticated users
5. **Sync incrementally** - don't block the UI
6. **Cache data locally** for better performance
7. **Clean up on logout** - clear sensitive data

## Testing Tips

1. Test with and without authentication
2. Test with empty database
3. Test with large datasets
4. Test error scenarios (network errors, DB errors)
5. Test on both iOS and Android
6. Test session expiration
7. Test concurrent operations

## Common Patterns

### Pattern 1: Load on Mount
```typescript
useEffect(() => {
  if (user) {
    loadData();
  }
}, [user]);
```

### Pattern 2: Optimistic Updates
```typescript
// Update UI immediately
setItems([...items, newItem]);

// Then save to database
try {
  await service.create(newItem);
} catch (error) {
  // Revert on error
  setItems(items);
}
```

### Pattern 3: Refresh on Focus
```typescript
useFocusEffect(
  React.useCallback(() => {
    if (user) {
      loadData();
    }
  }, [user])
);
```

## Next Steps

1. Start with one feature (e.g., projects)
2. Test thoroughly
3. Add more features incrementally
4. Monitor performance
5. Gather user feedback
6. Iterate and improve

Happy coding! 🚀

