# 🔐 Authentication & Database System

> Complete authentication and database implementation for LyricCue mobile app

## 📋 Quick Overview

Your LyricCue app now has a professional-grade authentication and database system built with:

- **SQLite** - Local database storage
- **Drizzle ORM** - Type-safe database operations
- **Expo SecureStore** - Secure session management
- **Zustand** - State management
- **SHA-256** - Password hashing

## 🚀 Quick Start

### 1. Install Dependencies (Already Done)

```bash
npm install better-auth drizzle-orm drizzle-kit --legacy-peer-deps
```

### 2. Run the App

```bash
npm start
# or
expo start
```

### 3. Test Authentication

1. Open the app
2. Go to Profile tab
3. Tap "Sign In"
4. Create an account
5. You're logged in! ✅

## 📁 Project Structure

```
src/
├── db/
│   ├── schema.ts              # Database tables and types
│   └── client.ts              # Database initialization
├── services/
│   ├── authService.ts         # Login, signup, logout
│   └── databaseService.ts     # CRUD operations
├── state/
│   └── auth.ts                # Auth state (Zustand)
└── screens/
    ├── AuthScreen.tsx         # Login/signup UI
    └── ProfileScreen.tsx      # User profile
```

## 🎯 Key Features

### Authentication
- ✅ Email/password registration
- ✅ Email/password login
- ✅ Secure logout
- ✅ Session persistence (30 days)
- ✅ Auto-restore on app restart
- ✅ Password hashing (SHA-256)
- ✅ Secure storage (Keychain/EncryptedSharedPreferences)

### Database
- ✅ 7 tables (users, sessions, accounts, projects, scripts, preferences, tokens)
- ✅ Type-safe operations with TypeScript
- ✅ Foreign key relationships
- ✅ Automatic timestamps
- ✅ User data isolation
- ✅ JSON metadata support

### UI
- ✅ Beautiful sign-in/sign-up screen
- ✅ Form validation
- ✅ Error handling
- ✅ Loading states
- ✅ Profile screen with user info
- ✅ Logout functionality

## 💻 Usage Examples

### Check if User is Logged In

```typescript
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { user, isInitialized } = useAuthStore();

  if (!isInitialized) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoginPrompt />;
  }

  return <AuthenticatedContent user={user} />;
}
```

### Create a Project

```typescript
import { projectService } from './src/services/databaseService';
import { useAuthStore } from './src/state/auth';

function MyComponent() {
  const { user } = useAuthStore();

  const createProject = async () => {
    if (!user) return;
    
    const projectId = await projectService.create(
      user.id,
      'My Project',
      'Project description'
    );
  };
}
```

### Save a Script

```typescript
import { scriptService } from './src/services/databaseService';

const saveScript = async () => {
  if (!user) return;
  
  await scriptService.create(
    user.id,
    'Script content...',
    'Script Title',
    projectId, // optional
    { readingSpeed: 180 } // metadata
  );
};
```

## 📚 Documentation

| Document | Description |
|----------|-------------|
| **SETUP.md** | Quick setup and testing guide |
| **AUTH_DATABASE_GUIDE.md** | Comprehensive usage documentation |
| **INTEGRATION_EXAMPLES.md** | Code examples for integration |
| **IMPLEMENTATION_SUMMARY.md** | Technical implementation details |

## 🔒 Security

- **Passwords**: Hashed with SHA-256 + salt
- **Sessions**: Stored in device secure storage
- **Data**: Scoped to user ID
- **Expiration**: 30-day session timeout

## 🎨 User Flow

```
App Start → Database Init → Check Session
    ↓
Session Valid? 
    ↓ Yes → Auto Login → Show User Data
    ↓ No  → Show Login Prompt
                ↓
        User Signs In/Up
                ↓
        Create Session → Store Securely
                ↓
        User Logged In ✅
```

## 🛠️ API Reference

### Auth Store

```typescript
const {
  user,              // Current user or null
  session,           // Current session or null
  isLoading,         // Loading state
  isInitialized,     // Init complete
  error,             // Error message
  login,             // Login function
  register,          // Register function
  logout,            // Logout function
  updateProfile,     // Update user profile
  clearError,        // Clear error state
} = useAuthStore();
```

### Database Services

```typescript
// Projects
await projectService.create(userId, name, description, folderId);
await projectService.getAll(userId);
await projectService.getById(projectId, userId);
await projectService.update(projectId, userId, data);
await projectService.delete(projectId, userId);

// Scripts
await scriptService.create(userId, content, title, projectId, metadata);
await scriptService.getAll(userId);
await scriptService.getByProject(userId, projectId);
await scriptService.update(scriptId, userId, data);
await scriptService.delete(scriptId, userId);

// Preferences
await preferencesService.get(userId);
await preferencesService.upsert(userId, data);
```

## 🧪 Testing

### Manual Testing
1. Sign up with new account ✅
2. Log out ✅
3. Log in with existing account ✅
4. Close and reopen app (session persists) ✅
5. Create project in database ⏳
6. Create script in database ⏳

### Automated Testing (Future)
- Unit tests for auth service
- Integration tests for database
- E2E tests for auth flow

## 🚧 Next Steps

### Immediate
1. ✅ Complete authentication system
2. ✅ Set up database schema
3. ✅ Create database services
4. ⏳ Integrate with ProjectsScreen
5. ⏳ Integrate with ScriptsScreen
6. ⏳ Sync user preferences

### Future Enhancements
- [ ] OAuth (Google, Apple, Facebook)
- [ ] Email verification
- [ ] Password reset
- [ ] Biometric authentication
- [ ] Cloud sync with backend
- [ ] Multi-device support
- [ ] Social features

## 📊 Database Schema

```
users
├── id (primary key)
├── email (unique)
├── name
├── emailVerified
└── timestamps

sessions
├── id (primary key)
├── userId (foreign key)
├── expiresAt
└── timestamps

accounts
├── id (primary key)
├── userId (foreign key)
├── password (hashed)
└── timestamps

projects
├── id (primary key)
├── userId (foreign key)
├── name
├── description
├── folderId
└── timestamps

scripts
├── id (primary key)
├── userId (foreign key)
├── projectId (foreign key)
├── content
├── title
├── metadata (JSON)
└── timestamps

user_preferences
├── id (primary key)
├── userId (foreign key, unique)
├── colorScheme
├── readingSpeed
├── preferences (JSON)
└── timestamps
```

## 🐛 Troubleshooting

### App won't start
```bash
rm -rf node_modules
npm install
npx expo start -c
```

### Database errors
Check console logs. Clear database if needed:
```typescript
import { clearDatabase } from './src/db/client';
await clearDatabase();
```

### Auth not working
- Verify email format
- Check password length (min 6 chars)
- Look for errors in console
- Ensure database is initialized

## 📱 Platform Support

- ✅ iOS 13+
- ✅ Android 6+
- ✅ Expo Go (development)
- ✅ Production builds

## 🎓 Resources

- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/)
- [Zustand](https://github.com/pmndrs/zustand)

## ✨ Features at a Glance

| Feature | Status | Description |
|---------|--------|-------------|
| Email/Password Auth | ✅ | Sign up and login |
| Session Management | ✅ | 30-day sessions |
| Secure Storage | ✅ | Keychain/Encrypted |
| SQLite Database | ✅ | Local persistence |
| Type Safety | ✅ | Full TypeScript |
| User Profiles | ✅ | Name, email, etc. |
| Projects | ✅ | CRUD operations |
| Scripts | ✅ | CRUD operations |
| Preferences | ✅ | User settings |
| Error Handling | ✅ | Graceful errors |
| Loading States | ✅ | UI feedback |
| Documentation | ✅ | Comprehensive |

## 💡 Tips

1. Always check `user` before database operations
2. Use provided services, not direct DB access
3. Handle errors with user-friendly messages
4. Test on real devices for secure storage
5. Monitor console for debugging
6. Keep documentation updated

## 🎉 Success Metrics

- ✅ Zero linter errors
- ✅ Type-safe operations
- ✅ Secure authentication
- ✅ Persistent sessions
- ✅ Beautiful UI
- ✅ Comprehensive docs

## 📞 Support

Need help?
1. Check documentation files
2. Review console logs
3. Check source code comments
4. Test incrementally

---

**Built for LyricCue** | Ready to use! 🚀

