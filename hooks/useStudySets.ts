
import { useCallback } from 'react';
import { StudySet } from '../types';
import { useLocalStorage } from './useLocalStorage';

const STUDY_SETS_KEY = 'quizgenius_study_sets';

export const useStudySets = () => {
  const [studySets, setStudySets] = useLocalStorage<StudySet[]>(STUDY_SETS_KEY, []);

  const addStudySet = useCallback((newSet: Omit<StudySet, 'id' | 'createdAt'>) => {
    const setWithId: StudySet = {
      ...newSet,
      id: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setStudySets(prevSets => [setWithId, ...prevSets]);
    return setWithId;
  }, [setStudySets]);

  const getStudySet = useCallback((id: string) => {
    return studySets.find(set => set.id === id);
  }, [studySets]);

  return { studySets, addStudySet, getStudySet };
};
