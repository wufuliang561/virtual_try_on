import React, { useState } from 'react';
import type { GeneratedOutfit } from '../types';
import { OutfitCard } from './OutfitCard';
import { SparklesIcon } from './Icons';

interface CanvasProps {
    generatedOutfits: GeneratedOutfit[];
    onDrop: () => void;
    onDeleteOutfit: (id: string) => void;
    onPreviewOutfit: (id: string) => void;
    onRerunOutfit: (id: string) => void;
}

export const Canvas: React.FC<CanvasProps> = ({ 
    generatedOutfits, 
    onDrop, 
    onDeleteOutfit, 
    onPreviewOutfit,
    onRerunOutfit
}) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragOver(false);
        onDrop();
    };

    const dropzoneClass = isDragOver ? 'bg-blue-50 ring-2 ring-blue-500 ring-offset-4 ring-offset-slate-50' : '';

    // Placeholder classes
    const placeholderBaseClasses = "col-span-full h-80 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-300 ease-in-out";
    const placeholderIdleClasses = "bg-white border-slate-300";
    const placeholderDragOverClasses = "bg-blue-100 border-blue-400 scale-105 shadow-lg";

    // Icon container classes
    const iconContainerBaseClasses = "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-300 ease-in-out";
    const iconContainerIdleClasses = "bg-slate-100";
    const iconContainerDragOverClasses = "bg-blue-200 scale-110";
    
    // Icon classes
    const iconBaseClasses = "w-8 h-8 transition-colors duration-300";
    const iconIdleClasses = "text-slate-400";
    const iconDragOverClasses = "text-blue-500";
    
    return (
        <div 
            className={`h-full flex flex-col gap-8 transition-all duration-300 rounded-2xl ${dropzoneClass}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-4xl font-bold text-slate-900">展示区</h2>
                    <p className="text-slate-500 mt-1">将服装拖拽到此区域生成试衣效果。您的创作将在这里展示。</p>
                </div>
            </div>
            
            <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 content-start">
                {generatedOutfits.length === 0 && (
                     <div className={`${placeholderBaseClasses} ${isDragOver ? placeholderDragOverClasses : placeholderIdleClasses}`}>
                        <div className={`${iconContainerBaseClasses} ${isDragOver ? iconContainerDragOverClasses : iconContainerIdleClasses}`}>
                            <SparklesIcon className={`${iconBaseClasses} ${isDragOver ? iconDragOverClasses : iconIdleClasses}`} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">等待您的创意！</h3>
                        <p className="text-slate-500 text-center">您的下一个AI生成的试衣效果<br/>将出现在这里。</p>
                    </div>
                )}
                {generatedOutfits.map(outfit => (
                    <OutfitCard 
                        key={outfit.id} 
                        outfit={outfit}
                        onDelete={() => onDeleteOutfit(outfit.id)}
                        onPreview={() => onPreviewOutfit(outfit.id)}
                        onRerun={() => onRerunOutfit(outfit.id)}
                    />
                ))}
            </div>
        </div>
    );
};