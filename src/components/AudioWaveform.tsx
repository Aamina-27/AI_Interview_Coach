/**
 * AI Interview Coach - Audio Waveform Animation Component
 */
import React from 'react';

interface AudioWaveformProps {
  active: boolean;
  color?: string;
  barCount?: number;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  active,
  color = 'bg-[#4A5D4E]',
  barCount = 12,
}) => {
  return (
    <div className="flex items-center justify-center gap-1.5 h-10 px-4">
      {Array.from({ length: barCount }).map((_, i) => {
        // Generate pseudo-random delay and height animation ratios
        const delay = (i * 0.1) % 0.8;
        const heights = active ? ['h-2', 'h-8', 'h-5', 'h-10', 'h-3', 'h-7', 'h-9'][i % 7] : 'h-2';

        return (
          <div
            key={i}
            className={`w-1 rounded-full transition-all duration-300 ${color} ${
              active ? 'animate-pulse' : 'opacity-40'
            } ${heights}`}
            style={{
              animationDelay: active ? `${delay}s` : '0s',
              animationDuration: '0.8s',
            }}
          />
        );
      })}
    </div>
  );
};
