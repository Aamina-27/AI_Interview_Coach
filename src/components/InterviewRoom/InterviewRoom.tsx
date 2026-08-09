/**
 * AI Interview Coach - Main Interview Room Component
 */
import React from 'react';
import { TopBar } from './TopBar';
import { InterviewerAvatar } from './InterviewerAvatar';
import { MicrophoneControl } from './MicrophoneControl';
import { TranscriptReview } from './TranscriptReview';
import { ProgressPanel } from './ProgressPanel';

export const InterviewRoom: React.FC = () => {
  return (
    <div className="bg-[#FBFBFA] text-[#2D2D2D] min-h-screen flex flex-col">
      <TopBar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Center Stage */}
        <div className="lg:col-span-8 space-y-6">
          <InterviewerAvatar />
          <MicrophoneControl />
          <TranscriptReview />
        </div>

        {/* Right Side Panel */}
        <div className="lg:col-span-4">
          <ProgressPanel />
        </div>
      </main>
    </div>
  );
};
