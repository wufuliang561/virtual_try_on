
import React, { useRef } from 'react';
import { UploadIcon, EditIcon } from './Icons';

interface ModelZoneProps {
    modelImage: string | null;
    onModelUpload: (file: File) => void;
}

export const ModelZone: React.FC<ModelZoneProps> = ({ modelImage, onModelUpload }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onModelUpload(file);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };
    
    const containerClasses = modelImage
        ? 'bg-amber-50 rounded-2xl'
        : 'bg-amber-50 rounded-2xl border-2 border-dashed border-slate-300';

    return (
        <div className="flex flex-col gap-3">
            <h2 className="text-xl font-bold text-slate-800">模特区域</h2>
            <div
                className={`relative flex items-center justify-center aspect-[3/4] transition-all duration-300 ${containerClasses}`}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                />
                {modelImage ? (
                    <div className="group relative w-full h-full">
                        <img src={modelImage} alt="模特区" className="object-contain h-full w-full rounded-2xl" />
                        <button
                            onClick={handleUploadClick}
                            className="absolute top-2 right-2 p-2 bg-black bg-opacity-40 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-opacity-60"
                            aria-label="更换模特图片"
                        >
                            <EditIcon className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleUploadClick}
                        className="flex flex-col items-center justify-center w-full h-full gap-2 text-slate-500 hover:text-blue-600 transition-colors"
                        aria-label="上传模特图片"
                    >
                        <UploadIcon className="w-10 h-10" />
                        <span className="font-semibold">上传模特</span>
                        <span className="text-xs">点击上传您的照片</span>
                    </button>
                )}
            </div>
        </div>
    );
};
