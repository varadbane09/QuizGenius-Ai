
import React from 'react';
import { UserProfile } from '../types';
import { Card } from './common/Card';
import { StarIcon } from './icons';

interface ProfileProps {
  profile: UserProfile;
  onBack: () => void;
}

const StatCard: React.FC<{ value: string | number; label: string; icon: React.ReactNode }> = ({ value, label, icon }) => (
    <div className="bg-purple-100 rounded-xl p-4 flex items-center">
        <div className="p-3 bg-white rounded-full mr-4">
            {icon}
        </div>
        <div>
            <p className="text-2xl font-bold text-purple-800">{value}</p>
            <p className="text-sm text-gray-600">{label}</p>
        </div>
    </div>
);


export const Profile: React.FC<ProfileProps> = ({ profile, onBack }) => {
  return (
    <div className="min-h-screen bg-purple-50 p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
            <button onClick={onBack} className="text-purple-600 hover:text-purple-800 font-semibold mb-4">&larr; Back to Dashboard</button>
            <Card className="!p-0 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-green-400 h-32 p-6 flex items-end">
                    <div className="w-28 h-28 bg-yellow-300 rounded-full flex items-center justify-center text-purple-800 font-bold text-6xl border-4 border-white -mb-14 shadow-lg">
                         {profile.fullName.charAt(0)}
                    </div>
                </div>
                <div className="pt-20 px-6 pb-6">
                    <h1 className="text-4xl font-bold text-purple-900">{profile.fullName}</h1>
                    <p className="text-gray-500 mt-1">{profile.standard}</p>
                </div>
                
                <div className="px-6 pb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <StatCard value={profile.stars} label="Total Stars" icon={<StarIcon className="w-6 h-6 text-yellow-500" />} />
                    <StatCard value={profile.birthday} label="Birthday" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0c-.454-.303-.977-.454-1.5-.454V8.546c.523 0 1.046-.151 1.5-.454a2.704 2.704 0 013 0 2.704 2.704 0 003 0 2.704 2.704 0 013 0 2.704 2.704 0 003 0c.454.303.977.454 1.5.454v7zM21 15.546V13a2 2 0 00-2-2h-1a2 2 0 00-2 2v3.546M3 15.546V13a2 2 0 012-2h1a2 2 0 012 2v3.546" /></svg>} />
                </div>
            </Card>

            <Card className="mt-6">
                <h2 className="text-2xl font-bold text-purple-800 mb-4">Badges</h2>
                <div className="flex space-x-4">
                    <div className="text-center p-2 rounded-lg bg-gray-100">
                        <div className="text-4xl">🌟</div>
                        <p className="text-xs">First Star</p>
                    </div>
                     <div className="text-center p-2 rounded-lg bg-gray-100">
                        <div className="text-4xl">✍️</div>
                        <p className="text-xs">Note Taker</p>
                    </div>
                     <div className="text-center p-2 rounded-lg bg-gray-100">
                        <div className="text-4xl">🧠</div>
                        <p className="text-xs">Quiz Whiz</p>
                    </div>
                </div>
                <p className="text-center text-gray-400 mt-4">More badges coming soon!</p>
            </Card>
        </div>
    </div>
  );
};
