// FIX: Implement the main App component to handle routing and state.
import React, { useState } from 'react';
import { useProfile } from './hooks/useProfile';
import { useStudySets } from './hooks/useStudySets';
import { UserProfile, View } from './types';
import { ProfileSetup } from './components/ProfileSetup';
import { Home } from './components/Home';
import { StudySetDashboard } from './components/StudySetDashboard';
import { AICreator } from './components/AICreator';
import { StudySetView } from './components/StudySetView';
import { Profile } from './components/Profile';
import { HelperAssistant } from './components/HelperAssistant';

const App: React.FC = () => {
  const { profile, saveProfile, addStars } = useProfile();
  const { studySets, addStudySet, getStudySet } = useStudySets();
  
  const [isStarted, setIsStarted] = useState(false);
  const [view, setView] = useState<View>('DASHBOARD');
  const [currentStudySetId, setCurrentStudySetId] = useState<string | null>(null);

  const handleNavigate = (newView: View, studySetId?: string) => {
    if (studySetId) {
      setCurrentStudySetId(studySetId);
    } else {
        setCurrentStudySetId(null);
    }
    setView(newView);
  };
  
  const handleProfileCreated = (newProfile: UserProfile) => {
    saveProfile(newProfile);
    // The component will re-render due to profile change
  };
  
  const handleLessonCreated = (newStudySetId: string) => {
    addStars(10); // Reward for creating a lesson
    handleNavigate('LESSON_VIEW', newStudySetId);
  };
  
  if (!isStarted) {
    return <Home onNavigate={() => setIsStarted(true)} />
  }

  if (!profile) {
    return <ProfileSetup onProfileCreated={handleProfileCreated} />;
  }
  
  const currentStudySet = currentStudySetId ? getStudySet(currentStudySetId) : null;
  
  switch (view) {
      case 'CREATE_LESSON':
          return <AICreator profile={profile} onLessonCreated={handleLessonCreated} onBack={() => handleNavigate('DASHBOARD')} addStudySet={addStudySet} />;
      case 'LESSON_VIEW':
          if (currentStudySet) {
              return <StudySetView studySet={currentStudySet} onBack={() => handleNavigate('DASHBOARD')} addStars={addStars} />;
          }
          // Fallback if set not found
          return <StudySetDashboard profile={profile} onNavigate={handleNavigate} studySets={studySets} />;
      case 'PROFILE':
          return <Profile profile={profile} onBack={() => handleNavigate('DASHBOARD')} />;
      case 'HELPER_ASSISTANT':
          return <HelperAssistant onBack={() => handleNavigate('DASHBOARD')} />;
      case 'DASHBOARD':
      default:
           return <StudySetDashboard profile={profile} onNavigate={handleNavigate} studySets={studySets} />;
  }
};

export default App;