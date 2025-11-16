import React, { useState, useRef, useEffect } from 'react';
import { Card } from './common/Card';
import { Button } from './common/Button';
import { Spinner } from './common/Spinner';
import { helperAssistantResponse } from '../services/geminiService';
import { ChatMessage } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface HelperAssistantProps {
    onBack: () => void;
}

export const HelperAssistant: React.FC<HelperAssistantProps> = ({ onBack }) => {
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<null | HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', parts: [{ text: input }] };
        const newHistory = [...history, userMessage];
        
        setHistory(newHistory);
        setInput('');
        setIsLoading(true);

        try {
            const responseText = await helperAssistantResponse(input, newHistory);
            const modelMessage: ChatMessage = { role: 'model', parts: [{ text: responseText }] };
            setHistory(prev => [...prev, modelMessage]);
        } catch (error) {
            console.error("Failed to get response from assistant", error);
            const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] };
            setHistory(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-4 sm:p-6 md:p-8 flex flex-col items-center bg-purple-50">
            <div className="w-full max-w-2xl">
                <button onClick={onBack} className="text-purple-600 hover:text-purple-800 font-semibold mb-4">&larr; Back to Dashboard</button>
                <Card className="w-full flex flex-col" style={{ height: 'calc(100vh - 120px)' }}>
                    <h1 className="text-3xl font-bold text-purple-800 text-center mb-4">Helper Assistant</h1>
                    <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                        {history.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                    <div className="prose prose-sm max-w-none">
                                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.parts[0].text}</ReactMarkdown>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="max-w-md p-3 rounded-2xl bg-gray-200 text-gray-800">
                                    <Spinner message="Thinking..." />
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                    <div className="mt-4 flex space-x-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            className="flex-grow px-4 py-2 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
                            placeholder="Ask a question..."
                            disabled={isLoading}
                        />
                        <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
                            Send
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};
