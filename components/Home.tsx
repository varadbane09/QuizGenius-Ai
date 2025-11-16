
import React from 'react';
import { Button } from './common/Button';
import { AcademicCapIcon } from './icons';

interface HomeProps {
  onNavigate: () => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-500 to-green-400 p-6 text-white text-center">
      <div className="absolute top-0 left-0 w-full h-full bg-purple-800 opacity-20 transform -skew-y-6"></div>
      <div className="relative z-10 flex flex-col items-center animate-fade-in-up">
        <div className="bg-yellow-400 p-5 rounded-full shadow-lg">
            <AcademicCapIcon className="h-20 w-20 text-purple-800" />
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold mt-6 drop-shadow-lg">QuizGenius AI</h1>
        <p className="mt-4 max-w-2xl text-lg md:text-xl text-purple-100">
          Your personal AI study partner. Turn notes into quizzes, master concepts, and ace your exams with confidence.
        </p>
        <div className="mt-10">
          <Button onClick={onNavigate} size="lg" variant="primary">
            Let's explore, play, and learn!
          </Button>
        </div>
      </div>
      <div className="absolute bottom-4 text-xs text-purple-200">
        Join 300+ million students worldwide!
      </div>
    </div>
  );
};
