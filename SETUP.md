# Quick Setup Guide

## What's Been Added

Your LyricCue mobile app now has:

✅ **SQLite Database** with Drizzle ORM
✅ **User Authentication** (email/password)
✅ **Secure Session Management**
✅ **Database Services** for projects, scripts, and preferences
✅ **Auth State Management** with Zustand
✅ **Updated UI** with real authentication

## Files Created/Modified

### New Files
- `src/db/schema.ts` - Database schema
- `src/db/client.ts` - Database client
- `src/services/authService.ts` - Authentication logic
- `src/services/databaseService.ts` - Database operations
- `src/state/auth.ts` - Auth state store
- `AUTH_DATABASE_GUIDE.md` - Comprehensive documentation

### Modified Files
- `App.tsx` - Added database and auth initialization
- `src/screens/AuthScreen.tsx` - Connected to real authentication
- `src/screens/ProfileScreen.tsx` - Shows real user data and logout

## How to Test

### 1. Start the App

```bash
npm start
# or
expo start
```

### 2. Test Authentication Flow

1. **Launch the app** - You'll see the onboarding screen (if first time)
2. **Navigate to Profile tab** - You'll see "Sign in to continue"
3. **Tap "Sign In"** - Opens the AuthScreen
4. **Create an account**:
   - Tap "Sign Up" at the bottom
   - Enter your name (e.g., "John Doe")
   - Enter email (e.g., "john@example.com")
   - Enter password (min 6 characters)
   - Confirm password
   - Tap "Create Account"
5. **You're logged in!** - Profile screen now shows your name and email
6. **Test logout** - Tap "Log Out" button

### 3. Test Sign In

1. After logging out, tap "Sign In" again
2. Enter the same email and password
3. Tap "Sign In"
4. You should be logged back in

### 4. Test Database (Optional)

Add this code to any screen to test database operations:

```typescript
import { projectService } from './src/services/databaseService';
import { useAuthStore } from './src/state/auth';

// In your component
const { user } = useAuthStore();

// Create a project
const testDatabase = async () => {
  if (!user) return;
  
  const projectId = await projectService.create(
    user.id,
    'Test Project',
    'This is a test project'
  );
  
  console.log('Created project:', projectId);
  
  // Get all projects
  const projects = await projectService.getAll(user.id);
  console.log('All projects:', projects);
};
```

## Database Location

The SQLite database is stored at:
- **iOS**: `~/Library/Application Support/lyriccue.db`
- **Android**: `/data/data/com.lyriccue.app/databases/lyriccue.db`

You can inspect it using:
- [DB Browser for SQLite](https://sqlitebrowser.org/)
- Expo's built-in database inspector (coming soon)

## Environment Variables (Optional)

For production, add a secure auth secret:

```json
// app.json
{
  "expo": {
    "extra": {
      "authSecret": "your-very-secure-random-string-here"
    }
  }
}
```

Then update `src/services/authService.ts` to use:
```typescript
process.env.EXPO_PUBLIC_AUTH_SECRET || 'default-secret'
```

## Next Steps

### Integrate with Existing Features

1. **Save projects to database** when user creates them
2. **Save scripts to database** when generated
3. **Sync user preferences** to database
4. **Add authentication guards** to protected screens

Example for ProjectsScreen:

```typescript
import { useAuthStore } from '../state/auth';
import { projectService } from '../services/databaseService';

function ProjectsScreen() {
  const { user } = useAuthStore();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user]);

  const loadProjects = async () => {
    if (!user) return;
    const dbProjects = await projectService.getAll(user.id);
    setProjects(dbProjects);
  };

  const createProject = async (name: string) => {
    if (!user) return;
    await projectService.create(user.id, name);
    await loadProjects();
  };

  // ... rest of component
}
```

### Add More Features

1. **OAuth Login** - Add Google/Apple sign-in
2. **Email Verification** - Verify user emails
3. **Password Reset** - Forgot password flow
4. **Profile Editing** - Let users update their profile
5. **Cloud Sync** - Sync data to a backend server
6. **Biometric Auth** - Add Face ID/Touch ID

## Troubleshooting

### App won't start
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start -c
```

### Database errors
Check console logs. If needed, clear the database:
```typescript
import { clearDatabase } from './src/db/client';
await clearDatabase();
```

### Authentication not working
- Check console for error messages
- Verify email format is valid
- Ensure password is at least 6 characters
- Check that database is initialized

## Resources

- **Full Documentation**: See `AUTH_DATABASE_GUIDE.md`
- **Drizzle ORM**: https://orm.drizzle.team/
- **Expo SQLite**: https://docs.expo.dev/versions/latest/sdk/sqlite/
- **Expo SecureStore**: https://docs.expo.dev/versions/latest/sdk/securestore/

## Support

If you encounter issues:
1. Check console logs
2. Review the documentation
3. Check the source code comments
4. Test on both iOS and Android

Happy coding! 🚀

