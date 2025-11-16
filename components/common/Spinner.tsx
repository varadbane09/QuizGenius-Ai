
import React from 'react';

interface SpinnerProps {
  message?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ message = "Analyzing..." }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-purple-700">
      <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-lg font-semibold">{message}</p>
    </div>
  );
};
