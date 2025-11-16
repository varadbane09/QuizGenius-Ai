import { GoogleGenAI, Type, GenerateContentResponse, Part } from "@google/genai";
import { Exam, ExamResult, Quiz, ConceptMapData, ChatMessage, QuestionType } from '../types';
import { fileToBase64 } from "../utils/fileUtils";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

const generationConfig = {
    topK: 64,
    topP: 0.95,
    temperature: 0.7,
};

export const generateStudyContentFromFiles = async (
    files: File[],
    standard: string
): Promise<{ title: string, subject: string, content: string }> => {
    
    const fileParts: Part[] = await Promise.all(
        files.map(async (file) => {
            const base64Data = await fileToBase64(file);
            return {
                inlineData: {
                    data: base64Data,
                    mimeType: file.type
                }
            };
        })
    );
    
    const prompt = `You are an expert educator. Analyze the following documents (images of notes, textbook pages, or a PDF document) and generate a comprehensive study lesson from them for a student in "${standard}".
    
    Your tasks:
    1.  Extract all relevant text and information from ALL the provided files.
    2.  Synthesize the information into a single, coherent, and well-structured lesson.
    3.  Create a clear and concise 'title' for the lesson.
    4.  Determine the appropriate 'subject' for the lesson (e.g., Science, Math, History, etc.).
    5.  Write the main 'content' of the lesson in Markdown format. Use headings, lists, bold text, and other formatting to make it easy to read and understand.
    
    Respond with a single JSON object.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: [{ parts: [{ text: prompt }, ...fileParts] }],
        config: {
            ...generationConfig,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    subject: { type: Type.STRING },
                    content: { type: Type.STRING, description: "The lesson content in Markdown format." }
                },
                required: ["title", "subject", "content"]
            }
        },
    });
    
    const text = response.text.trim();
    return JSON.parse(text);
}

export const generateQuiz = async (content: string, marks: number): Promise<Quiz> => {
    const prompt = `Based on the following lesson content, generate a quiz with exactly ${marks} questions. Each question should be worth 1 mark. The questions should be multiple-choice with 4 options. For each question, provide a brief explanation for why the correct answer is correct.
    
    Lesson Content:
    ${content}`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            ...generationConfig,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    questions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                question: { type: Type.STRING },
                                answer: { type: Type.STRING },
                                marks: { type: Type.INTEGER },
                                type: { type: Type.STRING, enum: ['mcq'] },
                                options: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                },
                                explanation: { type: Type.STRING, description: "A brief explanation of the correct answer." }
                            },
                            required: ["question", "answer", "marks", "type", "options", "explanation"]
                        }
                    }
                },
                required: ["title", "questions"]
            }
        }
    });

    const text = response.text.trim();
    return JSON.parse(text);
};


export const generateExam = async (content: string, totalMarks: number, questionTypes: QuestionType[]): Promise<Exam> => {
    const prompt = `Based on the following lesson content, generate a formal exam paper.
    
    Specifications:
    - Total Marks: Exactly ${totalMarks}.
    - Question Types to include: ${questionTypes.join(', ')}.
    - Marking Scheme:
        - 'mcq', 'true-false', 'fill-in-the-blanks', 'define-the-following', 'assertion-reason': 1 mark each.
        - 'draw-a-diagram', 'short-answer': 3 marks each.
        - 'long-answer': 5 marks each.
    
    Instructions:
    - Create a balanced mix of the requested question types.
    - The sum of marks for all questions MUST equal the specified total marks.
    - Provide a suitable title for the exam and a recommended duration in minutes.
    - For 'mcq', provide 4 options. For 'true-false', the answer should be 'True' or 'False'.
    
    Lesson Content:
    ${content}`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            ...generationConfig,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    duration: { type: Type.INTEGER },
                    questions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                question: { type: Type.STRING },
                                answer: { type: Type.STRING },
                                marks: { type: Type.INTEGER },
                                type: { type: Type.STRING, enum: ['mcq', 'true-false', 'fill-in-the-blanks', 'short-answer', 'long-answer', 'define-the-following', 'assertion-reason', 'draw-a-diagram']},
                                options: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                }
                            },
                            required: ["question", "answer", "marks", "type"]
                        }
                    }
                },
                required: ["title", "duration", "questions"]
            }
        }
    });

    const text = response.text.trim();
    return JSON.parse(text);
};

export const gradeAnswerSheet = async (exam: Exam, imageBase64: string, imageType: string): Promise<ExamResult> => {
    const prompt = `You are an AI examiner. You will be given an exam paper (questions, answers, and marks) and an image of a student's handwritten answer sheet. Your task is to grade the answer sheet.

    Follow these steps:
    1.  Carefully read each question and its correct answer from the provided exam JSON.
    2.  Locate the student's answer for each question in the image. Transcribe the student's answer accurately.
    3.  Compare the student's answer to the correct answer.
    4.  Award marks based on correctness and completeness. Be reasonable with partial marks.
    5.  Provide brief, constructive feedback for each answer.
    6.  Calculate the total awarded marks.
    7.  Provide overall feedback on the student's performance.

    Exam Paper:
    ${JSON.stringify(exam)}
    
    Student's Answer Sheet is in the provided image.
    
    Respond with a JSON object.`;

    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType: imageType,
        },
    };

    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: [{ parts: [textPart, imagePart] }],
        config: {
            ...generationConfig,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    awardedMarks: { type: Type.INTEGER },
                    totalMarks: { type: Type.INTEGER },
                    overallFeedback: { type: Type.STRING },
                    results: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                question: { type: Type.STRING },
                                studentAnswer: { type: Type.STRING },
                                feedback: { type: Type.STRING },
                                marksAwarded: { type: Type.INTEGER },
                                totalMarks: { type: Type.INTEGER }
                            },
                            required: ["question", "studentAnswer", "feedback", "marksAwarded", "totalMarks"]
                        }
                    }
                },
                required: ["awardedMarks", "totalMarks", "overallFeedback", "results"]
            }
        }
    });

    const text = response.text.trim();
    return JSON.parse(text);
};


export const helperAssistantResponse = async (prompt: string, history: ChatMessage[]): Promise<string> => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            ...generationConfig,
            systemInstruction: "You are QuizGenius Helper Assistant, a friendly and encouraging AI tutor for students. Your goal is to help students understand concepts, answer their questions, and guide them in their studies. Keep your answers concise, clear, and positive.",
        },
        history: history.slice(0, -1), // The last message is the new prompt
    });

    const response: GenerateContentResponse = await chat.sendMessage({ message: prompt });
    
    return response.text;
};

export const generateConceptMapFromContent = async (content: string): Promise<ConceptMapData> => {
    const prompt = `Based on the following lesson content, generate a hierarchical concept map. The response should be a single JSON object representing the root node of the concept map tree.

    Each node in the tree must have:
    - 'id': a short, unique, camelCase string.
    - 'label': a concise title for the concept.
    - 'details': a brief explanation of the concept.
    - 'children': an array of child nodes, which can be empty.

    The hierarchy should be logical, starting from the main idea and branching into secondary ideas and examples.

    Lesson Content:
    ${content}`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            ...generationConfig,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    details: { type: Type.STRING },
                    children: {
                        type: Type.ARRAY,
                        items: {
                           type: Type.OBJECT,
                           properties: {
                               id: { type: Type.STRING },
                               label: { type: Type.STRING },
                               details: { type: Type.STRING },
                               children: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: {}, FAKE: {type: Type.STRING} } } // Recursive definition is tricky, this is a workaround for schema validation
                           },
                           required: ["id", "label", "details", "children"]
                        }
                    }
                },
                required: ["id", "label", "details", "children"]
            }
        }
    });
    
    const text = response.text.trim();
    // A bit of a hack to handle recursive schema limitations
    return JSON.parse(text.replace(/"children": \[\]/g, '"children": []').replace(/"children":\s*\[\s*\{\s*\}\s*\]/g, '"children": []'));
};

export const getVideoSuggestion = async (topic: string): Promise<{videoUrl: string}> => {
    const prompt = `Find the single best, most relevant, and high-quality educational YouTube video for the topic: "${topic}". The video should be from a reputable source (like an educational channel, university, or well-known creator). Provide only the direct YouTube video URL. Respond with a JSON object containing the key "videoUrl".`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
            ...generationConfig,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    videoUrl: { type: Type.STRING }
                },
                required: ["videoUrl"]
            }
        }
    });

    const text = response.text.trim();
    const result = JSON.parse(text);
    // Ensure it's an embeddable URL
    result.videoUrl = result.videoUrl.replace("watch?v=", "embed/");
    return result;
};