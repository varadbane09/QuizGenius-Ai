
import { useCallback } from 'react';
import { UserProfile } from '../types';
import { useLocalStorage } from './useLocalStorage';

const PROFILE_KEY = 'quizgenius_user_profile';

export const useProfile = () => {
  const [profile, setProfile] = useLocalStorage<UserProfile | null>(PROFILE_KEY, null);

  const saveProfile = useCallback((newProfile: UserProfile) => {
    setProfile(newProfile);
  }, [setProfile]);

  const addStars = useCallback((stars: number) => {
    if (profile) {
      setProfile({ ...profile, stars: profile.stars + stars });
    }
  }, [profile, setProfile]);

  return { profile, saveProfile, addStars };
};
