import React, { useEffect } from 'react';
import { CloseIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';

interface LightboxProps {
    src: string;
    onClose: () => void;
    onNext: () => void;
    onPrev: () => void;
    hasNext: boolean;
    hasPrev: boolean;
}

export const Lightbox: React.FC<LightboxProps> = ({ src, onClose, onNext, onPrev, hasNext, hasPrev }) => {

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight' && hasNext) onNext();
            if (e.key === 'ArrowLeft' && hasPrev) onPrev();
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose, onNext, onPrev, hasNext, hasPrev]);


    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image/buttons area
            >
                {/* Image */}
                <img src={src} alt="生成的试衣效果预览" className="max-w-full max-h-full object-contain rounded-lg" />

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 md:top-2 md:right-2 p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors"
                    aria-label="关闭预览"
                >
                    <CloseIcon className="w-6 h-6" />
                </button>

                 {/* Prev Button */}
                {hasPrev && (
                    <button
                        onClick={onPrev}
                        className="absolute left-0 -translate-x-12 p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors"
                        aria-label="上一张图片"
                    >
                        <ChevronLeftIcon className="w-8 h-8" />
                    </button>
                )}

                {/* Next Button */}
                {hasNext && (
                     <button
                        onClick={onNext}
                        className="absolute right-0 translate-x-12 p-2 bg-slate-800 text-white rounded-full hover:bg-slate-700 transition-colors"
                        aria-label="下一张图片"
                    >
                        <ChevronRightIcon className="w-8 h-8" />
                    </button>
                )}
            </div>
        </div>
    );
};
