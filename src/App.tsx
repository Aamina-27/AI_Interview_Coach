/**
 * AI Interview Coach - Main Application View Router
 */
import React from 'react';
import { InterviewProvider, useInterview } from './context/InterviewContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { InterviewSetup } from './components/InterviewSetup';
import { InterviewRoom } from './components/InterviewRoom/InterviewRoom';
import { FeedbackView } from './components/FeedbackView';
import { InterviewSummary } from './components/InterviewSummary';
import { InterviewHistory } from './components/InterviewHistory';
import { SettingsPage } from './components/SettingsPage';

const AppContent: React.FC = () => {
  const { currentView } = useInterview();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <main className="flex-1">
        {currentView === 'landing' && <LandingPage />}
        {currentView === 'setup' && <InterviewSetup />}
        {currentView === 'room' && <InterviewRoom />}
        {currentView === 'feedback' && <FeedbackView />}
        {currentView === 'summary' && <InterviewSummary />}
        {currentView === 'history' && <InterviewHistory />}
        {currentView === 'settings' && <SettingsPage />}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <InterviewProvider>
      <AppContent />
    </InterviewProvider>
  );
}
