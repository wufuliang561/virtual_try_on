import React from 'react';
import type { GeneratedOutfit } from '../types';
import { Spinner } from './Spinner';
import { ErrorIcon, TrashIcon, RetryIcon, DownloadIcon } from './Icons';

interface OutfitCardProps {
    outfit: GeneratedOutfit;
    onDelete: () => void;
    onPreview: () => void;
    onRerun: () => void;
}

export const OutfitCard: React.FC<OutfitCardProps> = ({ outfit, onDelete, onPreview, onRerun }) => {
    
    const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

    const handleDeleteClick = (e: React.MouseEvent) => {
        stopPropagation(e);
        onDelete();
    };

    const handleRerunClick = (e: React.MouseEvent) => {
        stopPropagation(e);
        onRerun();
    };

    const handleDownloadClick = (e: React.MouseEvent) => {
        stopPropagation(e);
        if (!outfit.src) return;
        const link = document.createElement('a');
        link.href = outfit.src;
        link.download = `outfit-${outfit.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    const renderContent = () => {
        switch (outfit.status) {
            case 'loading':
                return (
                    <div className="flex flex-col items-center justify-center h-full gap-2 text-slate-500">
                        <Spinner />
                        <p className="text-sm font-medium">正在生成试衣效果...</p>
                    </div>
                );
            case 'done':
                return (
                     <img
                        src={outfit.src ?? ''}
                        alt="生成的试衣效果"
                        className="w-full h-full object-cover rounded-xl"
                    />
                );
            case 'error':
                return (
                    <div className="flex flex-col items-center justify-center h-full gap-2 text-red-500 p-4 text-center">
                        <ErrorIcon className="w-8 h-8"/>
                        <p className="text-sm font-semibold">生成失败</p>
                    </div>
                );
            default:
                return null;
        }
    };
    
    const isClickable = outfit.status === 'done';
    const showActions = outfit.status === 'done' || outfit.status === 'error';

    return (
        <div 
            className={`group relative aspect-[3/4] bg-white rounded-xl shadow-sm border border-slate-200 flex items-center justify-center ${isClickable ? 'cursor-pointer' : 'cursor-default'}`}
            onClick={isClickable ? onPreview : undefined}
        >
            {renderContent()}
            {showActions && (
                 <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={handleRerunClick}
                        className="p-1.5 bg-black bg-opacity-40 rounded-full text-white hover:bg-opacity-60 transition-colors"
                        aria-label="重新生成"
                        title="重新生成"
                    >
                        <RetryIcon className="w-4 h-4" />
                    </button>
                    {outfit.status === 'done' && (
                        <button
                            onClick={handleDownloadClick}
                            className="p-1.5 bg-black bg-opacity-40 rounded-full text-white hover:bg-opacity-60 transition-colors"
                            aria-label="下载试衣效果"
                            title="下载试衣效果"
                        >
                            <DownloadIcon className="w-4 h-4" />
                        </button>
                    )}
                    <button
                        onClick={handleDeleteClick}
                        className="p-1.5 bg-black bg-opacity-40 rounded-full text-white hover:bg-opacity-60 transition-colors"
                        aria-label="删除试衣效果"
                        title="删除试衣效果"
                    >
                        <TrashIcon className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};