import React, { useState, useCallback } from 'react';
import { UserProfile, StudySet } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { Spinner } from './common/Spinner';
import { generateStudyContentFromFiles } from '../services/geminiService';
import { ArrowUpOnSquareIcon, DocumentTextIcon, XMarkIcon } from './icons';

interface AICreatorProps {
  profile: UserProfile;
  onLessonCreated: (studySetId: string) => void;
  onBack: () => void;
  addStudySet: (newSet: Omit<StudySet, 'id' | 'createdAt'>) => StudySet;
}

export const AICreator: React.FC<AICreatorProps> = ({ profile, onLessonCreated, onBack, addStudySet }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(event.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  const handleCreateLesson = async () => {
    if (files.length === 0) {
      setError("Please upload at least one file.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { title, subject, content } = await generateStudyContentFromFiles(files, profile.standard);
      const newStudySet = addStudySet({ title, subject, content });
      onLessonCreated(newStudySet.id);
    } catch (err) {
      console.error(err);
      setError("The AI failed to create a lesson from your files. Please check the file types and try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-purple-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-3xl mx-auto">
        <button onClick={onBack} className="text-purple-600 hover:text-purple-800 font-semibold mb-4">&larr; Back to Dashboard</button>
        <Card>
          {isLoading ? (
            <div className="py-20">
              <Spinner message="AI is crafting your lesson..." />
            </div>
          ) : (
            <>
              <div className="text-center">
                <h1 className="text-3xl font-bold text-purple-800">Create a New Lesson</h1>
                <p className="text-gray-600 mt-2">Upload photos of your notes, textbook pages, or a PDF.</p>
              </div>

              <div className="mt-8">
                <label
                  htmlFor="file-upload"
                  className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-purple-300 border-dashed rounded-lg cursor-pointer bg-purple-50 hover:bg-purple-100 transition"
                >
                  <ArrowUpOnSquareIcon className="w-12 h-12 text-purple-400" />
                  <span className="mt-2 text-sm font-semibold text-purple-600">Click to upload or drag and drop</span>
                  <span className="mt-1 text-xs text-gray-500">Images (PNG, JPG) or PDF</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleFileChange} accept="image/*,application/pdf" />
                </label>
              </div>

              {files.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-gray-700">Selected Files:</h3>
                  <ul className="mt-2 space-y-2">
                    {files.map((file, index) => (
                      <li key={index} className="flex items-center justify-between p-2 bg-gray-100 rounded-md">
                        <div className="flex items-center">
                          <DocumentTextIcon className="w-6 h-6 text-gray-500 mr-3" />
                          <span className="text-sm font-medium text-gray-800">{file.name}</span>
                        </div>
                        <button onClick={() => removeFile(index)} className="p-1 rounded-full hover:bg-red-100 text-gray-500 hover:text-red-600">
                          <XMarkIcon className="w-5 h-5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

              <div className="mt-8 flex justify-end">
                <Button onClick={handleCreateLesson} disabled={files.length === 0} size="lg">
                  Generate Lesson with AI
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};
