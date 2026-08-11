/**
 * AI Interview Coach - Authentication Context (Supabase Auth)
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;
  setAuthError: (err: string | null) => void;

  signUp: (params: { fullName: string; email: string; password: string }) => Promise<void>;
  signIn: (params: { email: string; password: string }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (fullName: string, preferredRole?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Local storage key for fallback auth state when Supabase isn't live
  const LOCAL_MOCK_USER_KEY = 'interview_coach_mock_user';

  // Fetch or create profile in Supabase
  const fetchProfile = async (userId: string, email: string) => {
    if (!isSupabaseConfigured) {
      // Mock profile fallback
      const mockSaved = localStorage.getItem(LOCAL_MOCK_USER_KEY);
      if (mockSaved) {
        try {
          setProfile(JSON.parse(mockSaved));
          return;
        } catch {}
      }
      const defaultProfile: UserProfile = {
        id: 'prof_' + userId,
        user_id: userId,
        full_name: 'Demo Candidate',
        email: email,
        created_at: new Date().toISOString(),
      };
      setProfile(defaultProfile);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.warn('Error fetching profile from Supabase:', error);
      }

      if (data) {
        setProfile(data);
      } else {
        // Create initial profile record if not found
        const newProfile: UserProfile = {
          id: crypto.randomUUID(),
          user_id: userId,
          full_name: user?.user_metadata?.full_name || email.split('@')[0] || 'Candidate',
          email: email,
          created_at: new Date().toISOString(),
        };

        const { error: insertErr } = await supabase.from('profiles').insert([newProfile]);
        if (!insertErr) {
          setProfile(newProfile);
        } else {
          setProfile(newProfile);
        }
      }
    } catch (e) {
      console.error('Failed to handle user profile:', e);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      if (!isSupabaseConfigured) {
        // Fallback session restore
        const savedMock = localStorage.getItem(LOCAL_MOCK_USER_KEY);
        if (savedMock) {
          try {
            const parsed = JSON.parse(savedMock);
            const mockUser = {
              id: parsed.user_id || 'mock-user-123',
              email: parsed.email,
              user_metadata: { full_name: parsed.full_name },
              app_metadata: {},
              aud: 'authenticated',
              created_at: parsed.created_at || new Date().toISOString(),
            } as User;
            if (isMounted) {
              setUser(mockUser);
              setProfile(parsed);
            }
          } catch {}
        }
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const { data } = await supabase.auth.getSession();
        if (data.session && isMounted) {
          setSession(data.session);
          setUser(data.session.user);
          await fetchProfile(data.session.user.id, data.session.user.email || '');
        }
      } catch (err) {
        console.error('Error fetching Supabase session:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    initAuth();

    if (isSupabaseConfigured) {
      const { data: authListener } = supabase.auth.onAuthStateChange(
        async (event, currentSession) => {
          if (!isMounted) return;

          setSession(currentSession);
          setUser(currentSession?.user || null);

          if (currentSession?.user) {
            await fetchProfile(currentSession.user.id, currentSession.user.email || '');
          } else {
            setProfile(null);
          }
          setIsLoading(false);
        }
      );

      return () => {
        isMounted = false;
        authListener.subscription.unsubscribe();
      };
    }

    return () => {
      isMounted = false;
    };
  }, []);

  const signUp = async ({ fullName, email, password }: { fullName: string; email: string; password: string }) => {
    setAuthError(null);
    setIsLoading(true);

    if (!email || !password || password.length < 6) {
      setIsLoading(false);
      setAuthError('Password must be at least 6 characters.');
      throw new Error('Password must be at least 6 characters.');
    }

    if (!isSupabaseConfigured) {
      // Mock Sign Up fallback
      const mockUserId = 'usr_' + Date.now();
      const mockUser = {
        id: mockUserId,
        email,
        user_metadata: { full_name: fullName },
        app_metadata: {},
        aud: 'authenticated',
        created_at: new Date().toISOString(),
      } as User;

      const mockProfile: UserProfile = {
        id: 'prof_' + mockUserId,
        user_id: mockUserId,
        full_name: fullName,
        email: email,
        created_at: new Date().toISOString(),
      };

      setUser(mockUser);
      setProfile(mockProfile);
      localStorage.setItem(LOCAL_MOCK_USER_KEY, JSON.stringify(mockProfile));
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (error) {
        setAuthError(error.message);
        setIsLoading(false);
        throw error;
      }

      if (data.user) {
        setUser(data.user);
        setSession(data.session);

        const newProfile: UserProfile = {
          id: crypto.randomUUID(),
          user_id: data.user.id,
          full_name: fullName,
          email: email,
          created_at: new Date().toISOString(),
        };

        await supabase.from('profiles').insert([newProfile]);
        await supabase.from('user_settings').insert([{ user_id: data.user.id }]);
        setProfile(newProfile);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Registration failed');
      setIsLoading(false);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async ({ email, password }: { email: string; password: string }) => {
    setAuthError(null);
    setIsLoading(true);

    if (!isSupabaseConfigured) {
      // Mock Sign In fallback
      const mockSaved = localStorage.getItem(LOCAL_MOCK_USER_KEY);
      let mockProfile: UserProfile;
      if (mockSaved) {
        mockProfile = JSON.parse(mockSaved);
      } else {
        mockProfile = {
          id: 'prof_demo',
          user_id: 'usr_demo',
          full_name: email.split('@')[0] || 'Demo User',
          email,
          created_at: new Date().toISOString(),
        };
        localStorage.setItem(LOCAL_MOCK_USER_KEY, JSON.stringify(mockProfile));
      }

      const mockUser = {
        id: mockProfile.user_id,
        email: mockProfile.email,
        user_metadata: { full_name: mockProfile.full_name },
        app_metadata: {},
        aud: 'authenticated',
        created_at: mockProfile.created_at,
      } as User;

      setUser(mockUser);
      setProfile(mockProfile);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        setIsLoading(false);
        throw error;
      }

      if (data.user) {
        setUser(data.user);
        setSession(data.session);
        await fetchProfile(data.user.id, data.user.email || email);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Sign in failed');
      setIsLoading(false);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setAuthError(null);

    if (!isSupabaseConfigured) {
      // Fallback demo login with Google
      await signIn({ email: 'google.candidate@example.com', password: 'demo-password-123' });
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/#practice`,
          skipBrowserRedirect: true,
        },
      });

      if (error) {
        setAuthError(error.message);
        await signIn({ email: 'google.candidate@example.com', password: 'demo-password-123' });
        return;
      }

      if (data?.url) {
        // Pre-check if provider endpoint returns an error (e.g. 400 Unsupported provider)
        try {
          const checkRes = await fetch(data.url, { method: 'GET' });
          if (!checkRes.ok) {
            const errJson = await checkRes.json().catch(() => null);
            if (
              errJson?.msg?.includes('provider is not enabled') ||
              errJson?.error_code === 'validation_failed' ||
              checkRes.status === 400
            ) {
              console.warn('Google OAuth provider is not enabled on this Supabase project.');
              setAuthError('Google Sign-In is not enabled on your Supabase backend. Logging in as Demo User.');
              await signIn({ email: 'google.candidate@example.com', password: 'demo-password-123' });
              return;
            }
          }
        } catch (e) {
          // If CORS prevents fetch inspection, proceed to redirect
        }

        window.location.href = data.url;
      }
    } catch (err: any) {
      console.warn('Google authentication fallback:', err);
      setAuthError('Google Sign-In failed or is not enabled. Logging in as Demo User.');
      await signIn({ email: 'google.candidate@example.com', password: 'demo-password-123' });
    }
  };

  const forgotPassword = async (email: string) => {
    setAuthError(null);

    if (!email) {
      setAuthError('Please enter a valid email address.');
      throw new Error('Please enter a valid email address.');
    }

    if (!isSupabaseConfigured) {
      return; // Mock reset succeeds silently
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/#reset-password`,
      });

      if (error) {
        setAuthError(error.message);
        throw error;
      }
    } catch (err: any) {
      setAuthError(err.message || 'Failed to send password reset email.');
      throw err;
    }
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Sign out error:', e);
      }
    } else {
      localStorage.removeItem(LOCAL_MOCK_USER_KEY);
    }

    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const updateProfile = async (fullName: string, preferredRole?: string) => {
    if (!user) return;

    const updatedProfile: UserProfile = {
      ...(profile || {
        id: crypto.randomUUID(),
        user_id: user.id,
        email: user.email || '',
        created_at: new Date().toISOString(),
        full_name: fullName,
      }),
      full_name: fullName,
      preferred_role: preferredRole || profile?.preferred_role,
    };

    setProfile(updatedProfile);

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('profiles')
          .upsert([{ user_id: user.id, full_name: fullName, email: user.email }]);

        if (preferredRole) {
          await supabase
            .from('user_settings')
            .upsert([{ user_id: user.id, preferred_role: preferredRole }]);
        }
      } catch (e) {
        console.error('Failed to update profile in database:', e);
      }
    } else {
      localStorage.setItem(LOCAL_MOCK_USER_KEY, JSON.stringify(updatedProfile));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAuthenticated: Boolean(user),
        isLoading,
        authError,
        setAuthError,
        signUp,
        signIn,
        signInWithGoogle,
        forgotPassword,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
