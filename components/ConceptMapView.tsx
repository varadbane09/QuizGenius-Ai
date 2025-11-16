import React from 'react';
import { ConceptMapData, ConceptMapNode } from '../types';
import { Card } from './common/Card';
import { Button } from './common/Button';

interface ConceptMapViewProps {
  data: ConceptMapData;
  onBack: () => void;
}

const nodeColors = [
    'bg-purple-200 border-purple-400', // Level 0
    'bg-green-200 border-green-400',   // Level 1
    'bg-yellow-200 border-yellow-400', // Level 2
    'bg-blue-200 border-blue-400',     // Level 3
];

const Node: React.FC<{ node: ConceptMapNode, level: number }> = ({ node, level }) => {
    const color = nodeColors[level % nodeColors.length];
    
    return (
        <div className="flex items-start">
            {/* Vertical connector for all but the root */}
            {level > 0 && <div className="w-8 h-12 border-l-2 border-b-2 border-gray-300 rounded-bl-lg mr-4 flex-shrink-0"></div>}
            
            <div className="flex-grow">
                <div className={`p-4 border-2 rounded-xl shadow-md ${color}`}>
                    <h3 className="font-bold text-gray-800">{node.label}</h3>
                    <p className="text-sm text-gray-600 mt-1">{node.details}</p>
                </div>

                {node.children && node.children.length > 0 && (
                    <div className="mt-4 pl-4 space-y-4 relative">
                       {/* Vertical line connecting children */}
                       <div className="absolute top-0 left-0 w-0.5 h-full bg-gray-300 -translate-x-4"></div>
                        {node.children.map(child => (
                            <Node key={child.id} node={child} level={level + 1} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export const ConceptMapView: React.FC<ConceptMapViewProps> = ({ data, onBack }) => {
  return (
    <Card>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-purple-800">Concept Map</h2>
        <Button onClick={onBack} variant="ghost">Back to Lesson</Button>
      </div>
      <div className="overflow-x-auto p-4 bg-gray-50 rounded-lg">
        <Node node={data} level={0} />
      </div>
    </Card>
  );
};
