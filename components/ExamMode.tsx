import React, { useState, useEffect } from 'react';
import { Exam, ExamResult } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { CameraIcon } from './icons';
import { fileToBase64 } from '../utils/fileUtils';
import { gradeAnswerSheet } from '../services/geminiService';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface ExamModeProps {
  initialExam: Exam | null;
  studySetId: string;
  onFinish: (stars: number) => void;
}

type ExamStage = 'VIEWING_PAPER' | 'UPLOADING_ANSWERS' | 'GRADING' | 'VIEWING_RESULTS';

interface SavedExamState {
  exam: Exam;
  stage: ExamStage;
  answerSheetPreview: string | null;
  answerSheetMeta: { name: string; type: string } | null;
}

export const ExamMode: React.FC<ExamModeProps> = ({ initialExam, studySetId, onFinish }) => {
  const storageKey = `exam_progress_${studySetId}`;
  const [savedState, setSavedState] = useLocalStorage<SavedExamState | null>(storageKey, null);

  const [exam, setExam] = useState<Exam | null>(initialExam || savedState?.exam || null);
  const [stage, setStage] = useState<ExamStage>(savedState?.stage || 'VIEWING_PAPER');
  const [answerSheetFile, setAnswerSheetFile] = useState<File | null>(null); // This is transient
  const [answerSheetPreview, setAnswerSheetPreview] = useState<string | null>(savedState?.answerSheetPreview || null);
  const [answerSheetMeta, setAnswerSheetMeta] = useState<{ name: string; type: string } | null>(savedState?.answerSheetMeta || null);
  const [gradingResult, setGradingResult] = useState<ExamResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialExam) {
      // New exam started, reset everything
      setExam(initialExam);
      setStage('VIEWING_PAPER');
      setAnswerSheetFile(null);
      setAnswerSheetPreview(null);
      setAnswerSheetMeta(null);
      setGradingResult(null);
      setSavedState({
        exam: initialExam,
        stage: 'VIEWING_PAPER',
        answerSheetPreview: null,
        answerSheetMeta: null,
      });
    }
  }, [initialExam, setSavedState]);

  useEffect(() => {
    // Persist state changes
    if (exam && stage !== 'VIEWING_RESULTS') {
      setSavedState({ exam, stage, answerSheetPreview, answerSheetMeta });
    }
  }, [exam, stage, answerSheetPreview, answerSheetMeta, setSavedState]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAnswerSheetFile(file);
      setAnswerSheetMeta({ name: file.name, type: file.type });
      const reader = new FileReader();
      reader.onloadend = () => {
        setAnswerSheetPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGradeExam = async () => {
    if ((!answerSheetFile && !answerSheetPreview) || !exam) return;

    setStage('GRADING');
    setError(null);

    try {
      const base64Image = answerSheetFile ? await fileToBase64(answerSheetFile) : answerSheetPreview!.split(',')[1];
      const imageType = answerSheetFile ? answerSheetFile.type : answerSheetMeta!.type;

      const result = await gradeAnswerSheet(exam, base64Image, imageType);
      setGradingResult(result);
      setStage('VIEWING_RESULTS');
    } catch (err) {
      console.error(err);
      setError("The AI failed to grade your paper. This can happen with unclear images. Please try again with a clearer photo.");
      setStage('UPLOADING_ANSWERS');
    }
  };

  const finishAndClear = (stars: number) => {
    setSavedState(null);
    onFinish(stars);
  };
  
  if (!exam) {
    return (
      <Card>
        <h2 className="text-2xl font-bold text-purple-800 mb-2 text-center">Loading Exam...</h2>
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

  const totalMarks = exam.questions.reduce((sum, q) => sum + q.marks, 0);
  const starsEarned = gradingResult && totalMarks > 0 ? Math.round((gradingResult.awardedMarks / totalMarks) * 25) : 0;

  const renderViewingPaper = () => (
    <Card>
      <h2 className="text-3xl font-bold text-purple-800 mb-2 text-center">{exam.title}</h2>
      <div className="flex justify-between items-center text-sm text-gray-500 mb-6">
        <span>Duration: {exam.duration} minutes</span>
        <span>Total Marks: {totalMarks}</span>
      </div>
      <div className="p-4 bg-gray-50 rounded-lg max-h-[60vh] overflow-y-auto space-y-6">
        <p className="text-center font-semibold text-purple-700 bg-purple-100 p-3 rounded-md">
          Please write your answers on a separate sheet of paper.
        </p>
        {exam.questions.map((q, index) => (
          <div key={index}>
            <div className="flex justify-between items-baseline gap-4">
              <h3 className="text-lg font-semibold text-purple-800">{`Q${index + 1}: ${q.question}`}</h3>
              <span className="text-sm font-medium bg-purple-100 text-purple-700 px-2 py-1 rounded-full whitespace-nowrap">{`${q.marks} Marks`}</span>
            </div>
            {q.options && q.options.length > 0 && (
              <div className="mt-2 space-y-1 pl-4">
                {q.options.map((option, i) => (
                  <p key={i} className="text-gray-600">{`${String.fromCharCode(97 + i)}) ${option}`}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <Button onClick={() => setStage('UPLOADING_ANSWERS')} size="lg">
          Finished Writing? Submit Answers
        </Button>
      </div>
    </Card>
  );

  const renderUploadingAnswers = () => (
    <Card className="text-center">
      <h2 className="text-2xl font-bold text-purple-800 mb-4">Upload Your Answer Sheet</h2>
      <p className="text-gray-600 mb-6">Take a clear photo of your completed answer sheet and upload it here.</p>
      {error && <p className="text-red-500 mb-4 p-3 bg-red-50 rounded-md">{error}</p>}
      
      {answerSheetPreview ? (
        <div className="mb-4">
          <img src={answerSheetPreview} alt="Answer sheet preview" className="max-h-80 mx-auto rounded-lg shadow-md" />
        </div>
      ) : (
        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="w-full border-2 border-dashed border-purple-300 rounded-2xl p-12 flex flex-col items-center justify-center hover:bg-purple-100 transition">
            <CameraIcon className="w-16 h-16 text-purple-400" />
            <p className="mt-4 text-lg font-semibold text-purple-700">Click to upload photo</p>
          </div>
        </label>
      )}
      
      <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />

      <div className="mt-6 flex justify-center space-x-4">
        <Button onClick={() => setStage('VIEWING_PAPER')} variant="ghost">Back to Questions</Button>
        <Button onClick={handleGradeExam} disabled={!answerSheetFile && !answerSheetPreview}>Grade My Exam</Button>
      </div>
    </Card>
  );

  const renderGrading = () => (
    <Card>
      <Spinner message="Our AI examiner is grading your paper..." />
    </Card>
  );

  const renderResults = () => (
    gradingResult && (
      <Card>
        <h2 className="text-3xl font-bold text-purple-800 mb-4 text-center">Exam Results</h2>
        <div className="text-center mb-6">
          <p className="text-xl">Your score:</p>
          <p className="text-6xl font-extrabold text-green-500 my-2">{gradingResult.awardedMarks} <span className="text-3xl text-gray-500">/ {gradingResult.totalMarks}</span></p>
          {starsEarned > 0 && <p className="text-lg text-yellow-500 font-semibold">You earned {starsEarned} stars! ⭐</p>}
        </div>

        <div className="p-4 bg-purple-50 rounded-lg mb-6">
          <h3 className="font-bold text-purple-800">Overall Feedback:</h3>
          <p className="text-gray-700">{gradingResult.overallFeedback}</p>
        </div>
        
        <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
          {gradingResult.results.map((res, index) => (
            <div key={index} className="p-4 border rounded-lg bg-white">
              <p className="font-semibold text-gray-800">{res.question}</p>
              <p className="mt-2 text-sm text-gray-500"><span className="font-medium text-gray-600">Your Answer:</span> {res.studentAnswer || "Not answered"}</p>
              <p className="mt-2 text-sm text-green-700"><span className="font-medium text-green-800">Feedback:</span> {res.feedback}</p>
              <p className="text-right font-bold text-purple-700">{res.marksAwarded} / {res.totalMarks} Marks</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <Button onClick={() => finishAndClear(starsEarned)} size="lg" variant="secondary">Finish & Claim Stars</Button>
        </div>
      </Card>
    )
  );

  switch (stage) {
    case 'VIEWING_PAPER':
      return renderViewingPaper();
    case 'UPLOADING_ANSWERS':
      return renderUploadingAnswers();
    case 'GRADING':
      return renderGrading();
    case 'VIEWING_RESULTS':
      return renderResults();
    default:
      return renderViewingPaper();
  }
};
