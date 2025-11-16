import React from 'react';
import { UserProfile, View, StudySet } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { BookOpenIcon, SparklesIcon, StarIcon, LightbulbIcon } from './icons';

interface StudySetDashboardProps {
  profile: UserProfile;
  onNavigate: (view: View, studySetId?: string) => void;
  studySets: StudySet[];
}

const SubjectCard: React.FC<{subject: string, sets: StudySet[], onNavigate: (view: View, studySetId?: string) => void}> = ({ subject, sets, onNavigate }) => {
    const colors = {
        'Science': 'from-green-400 to-green-600',
        'Math': 'from-blue-400 to-blue-600',
        'History': 'from-yellow-500 to-orange-500',
        'Language': 'from-red-400 to-red-600',
        'Other': 'from-gray-400 to-gray-600',
    };
    const color = colors[subject as keyof typeof colors] || colors['Other'];

    return (
        <div className={`bg-gradient-to-br ${color} p-4 rounded-2xl shadow-lg text-white`}>
            <h3 className="font-bold text-xl mb-2">{subject}</h3>
            <div className="space-y-2">
                {sets.map(set => (
                    <button key={set.id} onClick={() => onNavigate('LESSON_VIEW', set.id)} className="w-full text-left p-2 bg-white/20 rounded-lg hover:bg-white/30 transition">
                        {set.title}
                    </button>
                ))}
            </div>
        </div>
    );
}

export const StudySetDashboard: React.FC<StudySetDashboardProps> = ({ profile, onNavigate, studySets }) => {
  // FIX: Explicitly type the accumulator in the reduce function to prevent potential type errors.
  const groupedSets = studySets.reduce<Record<string, StudySet[]>>((acc, set) => {
    const subject = set.subject || 'Other';
    if (!acc[subject]) {
      acc[subject] = [];
    }
    acc[subject].push(set);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-purple-50 p-4 sm:p-6 md:p-8">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-purple-800">Welcome, {profile.fullName.split(' ')[0]}!</h1>
          <p className="text-gray-500">Ready for a new challenge?</p>
        </div>
        <div className="flex items-center space-x-4">
             <div className="flex items-center bg-yellow-100 text-yellow-800 font-bold py-2 px-4 rounded-full">
                <StarIcon className="w-6 h-6 text-yellow-500 mr-2" />
                {profile.stars}
            </div>
            <button onClick={() => onNavigate('PROFILE')} className="w-14 h-14 bg-purple-200 rounded-full flex items-center justify-center text-purple-700 font-bold text-2xl shadow-md hover:scale-105 transition">
                {profile.fullName.charAt(0)}
            </button>
        </div>
      </header>

      <Card className="bg-gradient-to-r from-purple-600 to-purple-800 text-white mb-8">
        <div className="flex items-center">
            <SparklesIcon className="w-12 h-12 text-yellow-300 mr-4" />
            <div>
                <h2 className="text-xl font-bold">Daily Challenge</h2>
                <p className="text-purple-200">Create a new lesson from your notes and earn 10 stars!</p>
            </div>
            <Button onClick={() => onNavigate('CREATE_LESSON')} className="ml-auto" variant="primary">Create Now</Button>
        </div>
      </Card>
      
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-purple-800 mb-4">My Lessons</h2>
         {studySets.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl shadow-md">
                <BookOpenIcon className="w-16 h-16 mx-auto text-gray-300" />
                <p className="mt-4 text-gray-500">No lessons yet. Create your first one!</p>
                <Button onClick={() => onNavigate('CREATE_LESSON')} className="mt-4" variant="secondary">Create a Lesson</Button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(groupedSets).map(([subject, sets]) => (
                    <SubjectCard key={subject} subject={subject} sets={sets} onNavigate={onNavigate} />
                ))}
            </div>
        )}
      </div>

       <div className="fixed bottom-6 right-6">
            <Button onClick={() => onNavigate('HELPER_ASSISTANT')} className="!rounded-full !p-4 shadow-xl" variant="secondary">
                <LightbulbIcon className="w-8 h-8"/>
                <span className="sr-only">Helper Assistant</span>
            </Button>
        </div>
    </div>
  );
};