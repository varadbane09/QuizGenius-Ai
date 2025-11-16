import React, { useState, useEffect } from 'react';
import { StudySet, Quiz, Exam, ConceptMapData, QuestionType } from '../types';
import { Card } from './common/Card';
import { Button } from './common/Button';
import { Spinner } from './common/Spinner';
import { QuizMode } from './QuizMode';
import { ExamMode } from './ExamMode';
import { ConceptMapView } from './ConceptMapView';
import { FlashcardMode } from './FlashcardMode';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { generateQuiz, generateExam, generateConceptMapFromContent, getVideoSuggestion } from '../services/geminiService';
import { DocumentDuplicateIcon, PencilSquareIcon, RectangleStackIcon, ShareIcon, PlayCircleIcon, ChevronDownIcon } from './icons';

interface StudySetViewProps {
  studySet: StudySet;
  onBack: () => void;
  addStars: (stars: number) => void;
}

type Activity = 'QUIZ_SETUP' | 'QUIZ' | 'EXAM_SETUP' | 'EXAM' | 'FLASHCARDS' | 'CONCEPT_MAP' | 'VIDEO' | null;

const baseStudyModes = [
    { key: 'QUIZ', defaultLabel: "Take a Quiz", setupActivity: 'QUIZ_SETUP' as Activity, mainActivity: 'QUIZ' as Activity, icon: DocumentDuplicateIcon },
    { key: 'EXAM', defaultLabel: "Take an Exam", setupActivity: 'EXAM_SETUP' as Activity, mainActivity: 'EXAM' as Activity, icon: PencilSquareIcon },
    { key: 'FLASHCARDS', defaultLabel: "Flashcards", setupActivity: 'FLASHCARDS' as Activity, mainActivity: 'FLASHCARDS' as Activity, icon: RectangleStackIcon },
    { key: 'CONCEPT_MAP', defaultLabel: "Concept Map", setupActivity: 'CONCEPT_MAP' as Activity, mainActivity: 'CONCEPT_MAP' as Activity, icon: ShareIcon },
    { key: 'VIDEO', defaultLabel: "Get a Video", setupActivity: 'VIDEO' as Activity, mainActivity: 'VIDEO' as Activity, icon: PlayCircleIcon },
];

const questionTypes: { id: QuestionType, label: string }[] = [
  { id: 'mcq', label: 'Multiple Choice' },
  { id: 'true-false', label: 'True/False' },
  { id: 'fill-in-the-blanks', label: 'Fill in the Blanks' },
  { id: 'short-answer', label: 'Short Answer' },
  { id: 'long-answer', label: 'Long Answer' },
  { id: 'define-the-following', label: 'Definitions' },
  { id: 'assertion-reason', label: 'Assertion & Reason' },
  { id: 'draw-a-diagram', label: 'Diagram' },
];

export const StudySetView: React.FC<StudySetViewProps> = ({ studySet, onBack, addStars }) => {
  const [currentActivity, setCurrentActivity] = useState<Activity>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quizData, setQuizData] = useState<Quiz | null>(null);
  const [examData, setExamData] = useState<Exam | null>(null);
  const [conceptMapData, setConceptMapData] = useState<ConceptMapData | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isContentVisible, setIsContentVisible] = useState(false);
  const [hasQuizProgress, setHasQuizProgress] = useState(false);
  const [hasExamProgress, setHasExamProgress] = useState(false);

  // --- Setup States ---
  const [quizMarks, setQuizMarks] = useState(5);
  const [examMarks, setExamMarks] = useState(20);
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<QuestionType[]>(['mcq', 'short-answer']);

  const quizStorageKey = `quiz_progress_${studySet.id}`;
  const examStorageKey = `exam_progress_${studySet.id}`;

  useEffect(() => {
    setHasQuizProgress(!!localStorage.getItem(quizStorageKey));
    setHasExamProgress(!!localStorage.getItem(examStorageKey));
  }, [studySet.id, quizStorageKey, examStorageKey]);


  const handleFinishActivity = (stars: number, type: 'quiz' | 'exam' | 'other') => {
    if (stars > 0) {
      addStars(stars);
    }
    setCurrentActivity(null);
    
    if (type === 'quiz') {
        localStorage.removeItem(quizStorageKey);
        setHasQuizProgress(false);
        setQuizData(null);
    } else if (type === 'exam') {
        localStorage.removeItem(examStorageKey);
        setHasExamProgress(false);
        setExamData(null);
    }

    // Reset data
    setConceptMapData(null);
    setVideoUrl(null);
  };

  const handleStartActivity = async (activity: Activity) => {
    setIsLoading(true);
    setError(null);
    
    try {
        if (activity === 'QUIZ') {
            if (hasQuizProgress && !window.confirm("Starting a new quiz will delete your saved progress. Are you sure?")) {
              setIsLoading(false);
              return;
            }
            const quiz = await generateQuiz(studySet.content, quizMarks);
            if (quiz && quiz.questions.length > 0) {
              setQuizData(quiz);
              setCurrentActivity('QUIZ');
            } else {
              throw new Error("AI failed to generate a quiz.");
            }
        } else if (activity === 'EXAM') {
            if (hasExamProgress && !window.confirm("Starting a new exam will delete your saved progress. Are you sure?")) {
              setIsLoading(false);
              return;
            }
            const exam = await generateExam(studySet.content, examMarks, selectedQuestionTypes);
            if (exam && exam.questions.length > 0) {
              setExamData(exam);
              setCurrentActivity('EXAM');
            } else {
              throw new Error("AI failed to generate an exam with the selected criteria.");
            }
        } else if (activity === 'CONCEPT_MAP') {
            const map = await generateConceptMapFromContent(studySet.content);
            setConceptMapData(map);
            setCurrentActivity(activity);
        } else if (activity === 'VIDEO') {
            const { videoUrl } = await getVideoSuggestion(studySet.title);
            setVideoUrl(videoUrl);
            setCurrentActivity(activity);
        } else {
            setCurrentActivity(activity);
        }
    } catch (err) {
        console.error(err);
        setError(`Failed to generate the activity. The AI might be unable to process this content. Please try again or with a different lesson.`);
        setCurrentActivity(null);
    } finally {
        setIsLoading(false);
    }
  };

  const toggleQuestionType = (type: QuestionType) => {
    setSelectedQuestionTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const renderContent = () => {
    if (isLoading) {
        return <div className="py-20"><Spinner message="Generating your activity..." /></div>;
    }
    if (error) {
        return <div className="text-center p-4 bg-red-50 text-red-700 rounded-lg">
          <p>{error}</p>
          <Button onClick={() => setError(null)} className="mt-4">Try Again</Button>
        </div>;
    }

    switch (currentActivity) {
      case 'QUIZ_SETUP':
        return <Card>
            <h2 className="text-2xl font-bold text-purple-800 mb-4">Quiz Setup</h2>
            <label className="block text-gray-700 font-medium">Number of Questions (Marks):</label>
            <input type="number" value={quizMarks} onChange={e => setQuizMarks(parseInt(e.target.value, 10))} min="1" max="20" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
            <div className="mt-6 flex justify-between items-center">
                <Button variant="ghost" onClick={() => setCurrentActivity(null)}>Cancel</Button>
                <Button onClick={() => handleStartActivity('QUIZ')}>Start Quiz</Button>
            </div>
        </Card>
      case 'EXAM_SETUP':
         return <Card>
            <h2 className="text-2xl font-bold text-purple-800 mb-4">Exam Setup</h2>
            <div className="space-y-4">
                <div>
                    <label className="block text-gray-700 font-medium">Total Marks:</label>
                    <select value={examMarks} onChange={e => setExamMarks(parseInt(e.target.value, 10))} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500">
                        <option value="20">20 Marks</option>
                        <option value="40">40 Marks</option>
                        <option value="80">80 Marks</option>
                    </select>
                </div>
                <div>
                    <label className="block text-gray-700 font-medium">Question Types:</label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                        {questionTypes.map(({id, label}) => (
                            <label key={id} className={`flex items-center space-x-2 p-2 rounded-lg border-2 cursor-pointer ${selectedQuestionTypes.includes(id) ? 'bg-purple-100 border-purple-400' : 'bg-gray-50'}`}>
                                <input type="checkbox" checked={selectedQuestionTypes.includes(id)} onChange={() => toggleQuestionType(id)} className="h-4 w-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500" />
                                <span>{label}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
             <div className="mt-6 flex justify-between items-center">
                <Button variant="ghost" onClick={() => setCurrentActivity(null)}>Cancel</Button>
                <Button onClick={() => handleStartActivity('EXAM')} disabled={selectedQuestionTypes.length === 0}>Start Exam</Button>
            </div>
        </Card>
      case 'QUIZ':
        return <QuizMode initialQuiz={quizData} studySetId={studySet.id} onFinish={(stars) => handleFinishActivity(stars, 'quiz')} />;
      case 'EXAM':
        return <ExamMode initialExam={examData} studySetId={studySet.id} onFinish={(stars) => handleFinishActivity(stars, 'exam')} />;
      case 'FLASHCARDS':
        return <FlashcardMode content={studySet.content} onBack={() => handleFinishActivity(0, 'other')} />;
      case 'CONCEPT_MAP':
        return conceptMapData && <ConceptMapView data={conceptMapData} onBack={() => handleFinishActivity(0, 'other')} />;
      case 'VIDEO':
        return videoUrl && <Card>
          <h2 className="text-2xl font-bold text-purple-800 mb-4">Video Suggestion</h2>
          <div className="aspect-video">
            <iframe
              width="100%"
              height="100%"
              src={videoUrl}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="rounded-xl shadow-lg"
            ></iframe>
          </div>
          <Button onClick={() => handleFinishActivity(0, 'other')} className="mt-6">Back to Lesson</Button>
        </Card>;
      default:
        return null;
    }
  };

  const getStudyMode = (mode: typeof baseStudyModes[0]) => {
      const hasProgress = mode.key === 'QUIZ' ? hasQuizProgress : mode.key === 'EXAM' ? hasExamProgress : false;
      return {
          label: hasProgress ? `Resume ${mode.key.charAt(0) + mode.key.slice(1).toLowerCase()}` : mode.defaultLabel,
          icon: mode.icon,
          activity: hasProgress ? mode.mainActivity : mode.setupActivity,
      };
  }

  return (
    <div className="min-h-screen bg-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="text-purple-600 hover:text-purple-800 font-semibold mb-4">&larr; Back to Dashboard</button>

        <Card className="mb-6">
            <h1 className="text-4xl font-extrabold text-purple-900">{studySet.title}</h1>
            <p className="mt-1 text-lg text-gray-500 font-medium bg-purple-100 inline-block px-3 py-1 rounded-full">{studySet.subject}</p>
        </Card>
        
        {currentActivity ? renderContent() : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {baseStudyModes.map((mode) => {
                    const { label, icon: Icon, activity } = getStudyMode(mode);
                    return (
                        <button key={mode.key} onClick={() => setCurrentActivity(activity)} className="p-4 bg-white rounded-2xl shadow-lg text-left hover:shadow-xl hover:-translate-y-1 transition-transform group">
                            <Icon className="w-10 h-10 text-purple-500 mb-3 transition-colors group-hover:text-green-500" />
                            <h3 className="font-bold text-purple-800 text-lg">{label}</h3>
                        </button>
                    )
                })}
            </div>

             <Card>
                <button onClick={() => setIsContentVisible(!isContentVisible)} className="flex justify-between items-center w-full">
                    <h2 className="text-2xl font-bold text-purple-800">Lesson Content</h2>
                    <ChevronDownIcon className={`w-6 h-6 text-purple-600 transition-transform ${isContentVisible ? 'rotate-180' : ''}`} />
                </button>
                {isContentVisible && (
                    <div className="mt-4 prose prose-purple max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{studySet.content}</ReactMarkdown>
                    </div>
                )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
};
