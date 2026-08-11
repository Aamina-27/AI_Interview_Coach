/**
 * AI Interview Coach - Main Application View Router with Auth Protection
 */
import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { InterviewProvider, useInterview } from './context/InterviewContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { InterviewSetup } from './components/InterviewSetup';
import { InterviewRoom } from './components/InterviewRoom/InterviewRoom';
import { FeedbackView } from './components/FeedbackView';
import { InterviewSummary } from './components/InterviewSummary';
import { InterviewHistory } from './components/InterviewHistory';
import { InterviewDetailView } from './components/InterviewDetailView';
import { SettingsPage } from './components/SettingsPage';
import { ProfilePage } from './components/ProfilePage';
import { ProgressView } from './components/ProgressView';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';

const AppContent: React.FC = () => {
  const { currentView, setCurrentView } = useInterview();
  const { isAuthenticated, loading } = useAuth();

  // Guard protected views
  const protectedViews = ['setup', 'room', 'feedback', 'summary', 'history', 'settings', 'profile', 'detail', 'progress'];

  useEffect(() => {
    if (!loading && !isAuthenticated && protectedViews.includes(currentView)) {
      setCurrentView('login');
    }
  }, [currentView, isAuthenticated, loading, setCurrentView]);

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-[#2D2D2D] flex flex-col font-sans antialiased">
      <Navbar />

      <main className="flex-1">
        {currentView === 'landing' && <LandingPage />}
        {currentView === 'login' && <LoginPage />}
        {currentView === 'register' && <RegisterPage />}
        {currentView === 'forgot-password' && <ForgotPasswordPage />}
        {currentView === 'setup' && <InterviewSetup />}
        {currentView === 'room' && <InterviewRoom />}
        {currentView === 'feedback' && <FeedbackView />}
        {currentView === 'summary' && <InterviewSummary />}
        {currentView === 'history' && <InterviewHistory />}
        {currentView === 'detail' && <InterviewDetailView />}
        {currentView === 'progress' && <ProgressView />}
        {currentView === 'settings' && <SettingsPage />}
        {currentView === 'profile' && <ProfilePage />}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <InterviewProvider>
        <AppContent />
      </InterviewProvider>
    </AuthProvider>
  );
}
