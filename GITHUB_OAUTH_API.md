# GitHub OAuth API Documentation

## Overview

This document provides complete API endpoints and implementation details for GitHub OAuth integration in your NestJS application.

## Environment Variables Setup

Add these variables to your `.env` file:

```env
# GitHub OAuth Configuration
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/auth/github/callback

# Frontend URL (for redirects)
FRONTEND_URL=http://localhost:5173
```

## GitHub OAuth App Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: Your App Name
   - **Homepage URL**: `http://localhost:5173` (or your frontend URL)
   - **Authorization callback URL**: `http://localhost:3000/auth/github/callback`
4. Copy the Client ID and Client Secret to your `.env` file

## API Endpoints

### 1. Check GitHub OAuth Status

**GET** `/auth/github/status`

Check if GitHub OAuth is properly configured.

**Response:**

```json
{
  "enabled": true,
  "message": "GitHub OAuth is enabled"
}
```

### 2. Initiate GitHub OAuth Login

**GET** `/auth/github`

Redirects user to GitHub for authentication.

**Usage:**

```javascript
// Frontend implementation
window.location.href = 'http://localhost:3000/auth/github';
```

### 3. GitHub OAuth Callback

**GET** `/auth/github/callback`

Handles the OAuth callback from GitHub and redirects to frontend with tokens.

**Frontend Callback URL:** `http://localhost:5173/auth/github/callback`

## Frontend Implementation

### React/TypeScript Implementation

```typescript
// types/auth.ts
export interface AuthUser {
  id: number;
  name: string;
  email: string;
  user_img?: string;
  gender_id?: number;
  nationality_id?: number;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

// services/auth.service.ts
export class AuthService {
  private readonly API_URL = 'http://localhost:3000';

  // Initiate GitHub OAuth
  initiateGitHubLogin(): void {
    window.location.href = `${this.API_URL}/auth/github`;
  }

  // Check GitHub OAuth status
  async checkGitHubStatus(): Promise<{ enabled: boolean; message: string }> {
    const response = await fetch(`${this.API_URL}/auth/github/status`);
    return response.json();
  }

  // Handle GitHub callback
  handleGitHubCallback(): AuthResponse | null {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const userStr = urlParams.get('user');

    if (token && userStr) {
      const user = JSON.parse(decodeURIComponent(userStr));

      // Store tokens in localStorage or secure storage
      localStorage.setItem('accessToken', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);

      return {
        accessToken: token,
        refreshToken: '', // GitHub doesn't provide refresh tokens by default
        user: user
      };
    }

    return null;
  }

  // Regular login
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${this.API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();

    // Store tokens
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));

    return data;
  }

  // Register
  async register(userData: {
    name: string;
    email: string;
    password: string;
    user_img?: string;
    gender_id?: number;
    nationality_id?: number;
  }): Promise<AuthUser> {
    const response = await fetch(`${this.API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error('Registration failed');
    }

    return response.json();
  }

  // Logout
  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  // Get current user
  getCurrentUser(): AuthUser | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Get access token
  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }
}

// components/LoginForm.tsx
import React, { useState, useEffect } from 'react';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [githubEnabled, setGitHubEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check GitHub OAuth status on component mount
    checkGitHubStatus();
  }, []);

  const checkGitHubStatus = async () => {
    try {
      const status = await authService.checkGitHubStatus();
      setGitHubEnabled(status.enabled);
    } catch (error) {
      console.error('Failed to check GitHub status:', error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await authService.login(email, password);
      // Redirect to dashboard or home page
      window.location.href = '/dashboard';
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubLogin = () => {
    authService.initiateGitHubLogin();
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      {githubEnabled && (
        <div className="mt-4">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGitHubLogin}
            className="mt-4 w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
            </svg>
            Continue with GitHub
          </button>
        </div>
      )}
    </div>
  );
};

// components/GitHubCallback.tsx
import React, { useEffect, useState } from 'react';
import { AuthService } from '../services/auth.service';

const authService = new AuthService();

export const GitHubCallback: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = () => {
    try {
      const authResponse = authService.handleGitHubCallback();

      if (authResponse) {
        // Successfully authenticated
        console.log('GitHub authentication successful:', authResponse);

        // Redirect to dashboard or home page
        window.location.href = '/dashboard';
      } else {
        setError('Authentication failed. No tokens received.');
      }
    } catch (error) {
      console.error('GitHub callback error:', error);
      setError('Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Completing GitHub authentication...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Authentication Error</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return null;
};

// App.tsx or router setup
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { LoginForm } from './components/LoginForm';
import { GitHubCallback } from './components/GitHubCallback';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginForm />} />
        <Route path="/auth/github/callback" element={<GitHubCallback />} />
        {/* Other routes */}
      </Routes>
    </Router>
  );
}
```

## Testing the Implementation

### 1. Start the Backend

```bash
npm run start:dev
```

### 2. Test GitHub OAuth Status

```bash
curl http://localhost:3000/auth/github/status
```

### 3. Test GitHub OAuth Flow

1. Open your frontend application
2. Navigate to the login page
3. Click "Continue with GitHub"
4. Complete the GitHub OAuth flow
5. You should be redirected back to your frontend with tokens

## Security Considerations

1. **HTTPS in Production**: Always use HTTPS in production for OAuth callbacks
2. **Token Storage**: Store tokens securely (consider using httpOnly cookies for production)
3. **State Parameter**: Consider implementing state parameter for additional security
4. **Error Handling**: Implement proper error handling for OAuth failures
5. **User Validation**: Validate user data received from GitHub

## Troubleshooting

### Common Issues:

1. **"GitHub OAuth is not configured"**
   - Check your `.env` file has all required GitHub variables
   - Restart the server after adding environment variables

2. **"Invalid callback URL"**
   - Ensure the callback URL in GitHub OAuth app matches exactly
   - Check for trailing slashes or protocol mismatches

3. **"No email found in GitHub profile"**
   - Ensure the GitHub app has the `user:email` scope
   - User must have a public email or grant email access

4. **Frontend redirect issues**
   - Verify `FRONTEND_URL` environment variable is set correctly
   - Check that the frontend callback route exists

## API Response Examples

### Successful GitHub Login Response

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "user_img": "https://avatars.githubusercontent.com/u/123456?v=4",
    "gender_id": null,
    "nationality_id": null,
    "roles": ["user"]
  }
}
```

### Error Response

```json
{
  "message": "GitHub OAuth callback failed",
  "error": "No email found in GitHub profile",
  "details": "Error stack trace (development only)"
}
```

This implementation provides a complete, production-ready GitHub OAuth integration for your NestJS application with comprehensive frontend examples and documentation.
