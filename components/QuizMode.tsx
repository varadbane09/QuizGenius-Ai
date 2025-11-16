// FIX: Create the QuizMode component for interactive quizzes.
import React, { useState, useEffect } from 'react';
import { Quiz, Question } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { ProgressBar } from './common/ProgressBar';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface QuizModeProps {
  initialQuiz: Quiz | null;
  studySetId: string;
  onFinish: (stars: number) => void;
}

interface SavedQuizState {
    quiz: Quiz;
    currentQuestionIndex: number;
    selectedAnswers: (string | null)[];
}

export const QuizMode: React.FC<QuizModeProps> = ({ initialQuiz, studySetId, onFinish }) => {
  const storageKey = `quiz_progress_${studySetId}`;
  const [savedState, setSavedState] = useLocalStorage<SavedQuizState | null>(storageKey, null);

  const [quiz, setQuiz] = useState<Quiz | null>(initialQuiz || savedState?.quiz || null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(savedState?.currentQuestionIndex || 0);
  const [selectedAnswers, setSelectedAnswers] = useState<(string | null)[]>(
    savedState?.selectedAnswers || (quiz ? new Array(quiz.questions.length).fill(null) : [])
  );
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    if (initialQuiz) {
        // This is a new quiz, so we reset the state and persist it.
        const newAnswers = new Array(initialQuiz.questions.length).fill(null);
        setQuiz(initialQuiz);
        setCurrentQuestionIndex(0);
        setSelectedAnswers(newAnswers);
        setScore(null);
        setSavedState({
            quiz: initialQuiz,
            currentQuestionIndex: 0,
            selectedAnswers: newAnswers,
        });
    }
  }, [initialQuiz, setSavedState]);

  useEffect(() => {
    // Persist progress whenever the user navigates or answers a question.
    if (score === null && quiz) {
        setSavedState({ quiz, currentQuestionIndex, selectedAnswers });
    }
  }, [currentQuestionIndex, selectedAnswers, quiz, score, setSavedState]);


  if (!quiz) {
    return (
      <Card>
        <h2 className="text-2xl font-bold text-purple-800 mb-2 text-center">Loading Quiz...</h2>
        <p className="text-center text-gray-600">
          If this takes too long, please go back and try again.
        </p>
        <div className="mt-6 flex justify-center">
          <Button onClick={() => onFinish(0)} variant="primary">
            Go Back
          </Button>
        </div>
      </Card>
    );
  }
  
  const currentQuestion = quiz.questions[currentQuestionIndex];
  
  const handleAnswerSelect = (option: string) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = option;
    setSelectedAnswers(newAnswers);
  };
  
  const handleSubmitQuiz = () => {
    let newScore = 0;
    quiz.questions.forEach((q, index) => {
      if (selectedAnswers[index]?.toLowerCase().trim() === q.answer.toLowerCase().trim()) {
        newScore += q.marks;
      }
    });
    setScore(newScore);
  };
  
  const goToNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
        handleSubmitQuiz();
    }
  };

  const finishAndClear = (stars: number) => {
      setSavedState(null); // Clear progress from local storage
      onFinish(stars);
  }

  const getOptions = (question: Question): string[] => {
    if (question.type === 'true-false') {
        return ['True', 'False'];
    }
    return question.options || [];
  }
  
  const renderQuestion = (question: Question) => {
    const selectedOption = selectedAnswers[currentQuestionIndex];
    return (
      <div>
        <h3 className="text-lg font-semibold text-purple-800">{`Question ${currentQuestionIndex + 1}`}</h3>
        <p className="mt-2 text-gray-700 text-xl">{question.question}</p>
        <div className="mt-4 space-y-3">
          {getOptions(question).map((option, index) => {
             const isSelected = selectedOption === option;
             return (
              <button 
                key={index} 
                onClick={() => handleAnswerSelect(option)}
                className={`w-full text-left p-4 border-2 rounded-xl transition ${isSelected ? 'bg-purple-200 border-purple-500' : 'bg-white border-gray-300 hover:bg-purple-50'}`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>
    );
  };

  if (score !== null) {
      const totalMarks = quiz.questions.reduce((sum, q) => sum + q.marks, 0);
      const starsEarned = totalMarks > 0 && (score / totalMarks) > 0.6 ? 5 : 0; // Earn 5 stars for >60%
    return (
      <Card>
        <h2 className="text-3xl font-bold text-purple-800 text-center">Quiz Results</h2>
        <div className="text-center my-4">
            <p className="text-xl">Your score:</p>
            <p className="text-5xl font-bold text-green-500 my-2">{score} <span className="text-3xl text-gray-500">/ {totalMarks}</span></p>
            {starsEarned > 0 && <p className="text-lg text-yellow-500">You earned {starsEarned} stars! ⭐</p>}
        </div>

        <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2 mt-6">
            {quiz.questions.map((question, index) => {
                const userAnswer = selectedAnswers[index];
                const isCorrect = userAnswer?.toLowerCase().trim() === question.answer.toLowerCase().trim();
                return (
                    <div key={index} className={`p-4 border-2 rounded-lg ${isCorrect ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}>
                        <p className="font-semibold text-gray-800">{`Q${index + 1}: ${question.question}`}</p>
                        <p className={`mt-2 text-sm ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                            <span className="font-medium">Your answer: </span>{userAnswer || "Not answered"} {isCorrect ? '✅' : '❌'}
                        </p>
                        {!isCorrect && (
                            <p className="mt-1 text-sm text-green-800">
                                <span className="font-medium">Correct answer: </span>{question.answer}
                            </p>
                        )}
                        {question.explanation && (
                            <p className="mt-2 text-sm text-gray-700 p-2 bg-yellow-100 rounded-md">
                                <span className="font-bold">Explanation: </span>{question.explanation}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>

        <div className="mt-8 flex justify-center">
            <Button onClick={() => finishAndClear(starsEarned)}>Back to Lesson</Button>
        </div>
    </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-2xl font-bold text-purple-800 mb-4 text-center">{quiz.title}</h2>
      <div className="mb-6">
        <ProgressBar current={currentQuestionIndex + 1} total={quiz.questions.length} />
      </div>
      
      <div className="min-h-[250px]">
        {renderQuestion(currentQuestion)}
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={goToNext} disabled={!selectedAnswers[currentQuestionIndex]}>
          {currentQuestionIndex < quiz.questions.length - 1 ? 'Next' : 'Submit'}
        </Button>
      </div>
    </Card>
  );
};
