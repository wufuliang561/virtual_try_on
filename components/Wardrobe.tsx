import React, { useRef } from 'react';
import type { WardrobeItem } from '../types';
import { UploadIcon, TrashIcon } from './Icons';

interface WardrobeProps {
    items: WardrobeItem[];
    onWardrobeUpload: (files: FileList) => void;
    onDragStart: (item: WardrobeItem) => void;
    onDeleteItem: (id: string) => void;
}

export const Wardrobe: React.FC<WardrobeProps> = ({ items, onWardrobeUpload, onDragStart, onDeleteItem }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            onWardrobeUpload(event.target.files);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex flex-col gap-3 flex-grow min-h-0">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800">衣橱区</h2>
                <button 
                    onClick={handleUploadClick} 
                    className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                >
                    <UploadIcon className="w-4 h-4" />
                    上传
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                    multiple
                />
            </div>
            <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-2 -mr-2 flex-grow">
                {items.map(item => (
                    <div
                        key={item.id}
                        draggable
                        onDragStart={() => onDragStart(item)}
                        className="group relative aspect-square bg-slate-100 rounded-lg p-2 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                    >
                        <img
                            src={item.src}
                            alt="服装物品"
                            className="w-full h-full object-contain"
                            draggable="false"
                        />
                        <button
                             onClick={() => onDeleteItem(item.id)}
                             className="absolute top-2 right-2 p-1.5 bg-black bg-opacity-40 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-opacity-60"
                             aria-label="删除物品"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};