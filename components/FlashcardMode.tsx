import React from 'react';
import { Card } from './common/Card';
import { Button } from './common/Button';

interface FlashcardModeProps {
  content: string; // Will be used to generate Q&A flashcards
  onBack: () => void;
}

export const FlashcardMode: React.FC<FlashcardModeProps> = ({ content, onBack }) => {
  // Placeholder logic. In a full implementation, you'd call Gemini
  // to generate Q&A pairs from the content and display them here.
  
  return (
    <Card>
      <h2 className="text-2xl font-bold text-purple-800 mb-4">Flashcards</h2>
      <div className="bg-yellow-200 h-64 flex items-center justify-center rounded-2xl text-center p-4">
        <p className="text-purple-800 font-semibold text-lg">
            Flashcard feature is coming soon! <br/>
            AI will generate question and answer cards from your notes.
        </p>
      </div>
      <Button onClick={onBack} className="mt-6">Back to Lesson</Button>
    </Card>
  );
};
