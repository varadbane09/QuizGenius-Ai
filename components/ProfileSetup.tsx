
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { SparklesIcon } from './icons';

interface ProfileSetupProps {
  onProfileCreated: (profile: UserProfile) => void;
}

export const ProfileSetup: React.FC<ProfileSetupProps> = ({ onProfileCreated }) => {
  const [fullName, setFullName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [standard, setStandard] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName && birthday && standard) {
      const newProfile: UserProfile = {
        fullName,
        birthday,
        standard,
        stars: 0,
      };
      onProfileCreated(newProfile);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-purple-500 to-green-400 flex items-center justify-center p-4">
      <Card className="w-full max-w-md animate-fade-in-up">
        <div className="text-center">
            <SparklesIcon className="w-16 h-16 text-yellow-400 mx-auto" />
            <h1 className="text-3xl font-bold text-purple-800 mt-4">Welcome to QuizGenius!</h1>
            <p className="text-gray-600 mt-2">Let's get your profile set up.</p>
        </div>
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500"
              placeholder="e.g., Rohan Kumar"
              required
            />
          </div>
          <div>
            <label htmlFor="birthday" className="block text-sm font-medium text-gray-700">Birthday</label>
            <input
              type="date"
              id="birthday"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
              required
            />
          </div>
          <div>
            <label htmlFor="standard" className="block text-sm font-medium text-gray-700">Class / Standard</label>
            <input
              type="text"
              id="standard"
              value={standard}
              onChange={(e) => setStandard(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500"
              placeholder="e.g., 10th Standard, NEET Aspirant"
              required
            />
          </div>
          <Button type="submit" size="lg" className="w-full flex justify-center items-center">
            Let's Start Learning!
          </Button>
        </form>
      </Card>
    </div>
  );
};
