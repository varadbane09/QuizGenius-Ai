
import React from 'react';

interface ProgressBarProps {
    current: number;
    total: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
    const percentage = total > 0 ? (current / total) * 100 : 0;

    return (
        <div>
            <div className="flex justify-between mb-1">
                <span className="text-base font-medium text-purple-700">Progress</span>
                <span className="text-sm font-medium text-purple-700">{current} / {total}</span>
            </div>
            <div className="w-full bg-purple-200 rounded-full h-2.5">
                <div 
                    className="bg-green-400 h-2.5 rounded-full transition-all duration-500 ease-out" 
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
};
