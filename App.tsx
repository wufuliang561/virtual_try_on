
import React, { useState, useCallback } from 'react';
import { ModelZone } from './components/ModelZone';
import { Wardrobe } from './components/Wardrobe';
import { Canvas } from './components/Canvas';
import { Lightbox } from './components/Lightbox';
import type { WardrobeItem, GeneratedOutfit } from './types';
import { fileToBase64 } from './utils/fileUtils';
import { generateOutfit } from './services/geminiService';
import { ChevronLeftIcon, ChevronRightIcon } from './components/Icons';

const App: React.FC = () => {
    const [modelImage, setModelImage] = useState<{ file: File, src: string } | null>(null);
    const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
    const [generatedOutfits, setGeneratedOutfits] = useState<GeneratedOutfit[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [draggedItem, setDraggedItem] = useState<WardrobeItem | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Lightbox State
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    const [currentLightboxIndex, setCurrentLightboxIndex] = useState<number | null>(null);

    const handleModelUpload = useCallback(async (file: File) => {
        try {
            const src = await fileToBase64(file);
            setModelImage({ file, src });
        } catch (err) {
            setError('Failed to load model image.');
            console.error(err);
        }
    }, []);

    const handleWardrobeUpload = useCallback(async (files: FileList) => {
        const newItems: WardrobeItem[] = [];
        for (const file of Array.from(files)) {
            try {
                const src = await fileToBase64(file);
                newItems.push({ id: crypto.randomUUID(), file, src });
            // FIX: Added curly braces to the catch block to correctly handle errors and fix component scope.
            } catch (err) {
                setError('Failed to load a wardrobe item.');
                console.error(err);
            }
        }
        setWardrobeItems(prev => [...prev, ...newItems]);
    }, []);
    
    const handleWardrobeItemDelete = (id: string) => {
        setWardrobeItems(prev => prev.filter(item => item.id !== id));
    };

    const handleGeneratedOutfitDelete = (id: string) => {
        setGeneratedOutfits(prev => prev.filter(outfit => outfit.id !== id));
    };

    const handleGenerateOutfit = useCallback(async (clothingItem: WardrobeItem) => {
        if (!modelImage) {
            setError("Please upload a model image first.");
            return;
        }

        const newOutfitId = crypto.randomUUID();
        setGeneratedOutfits(prev => [{ 
            id: newOutfitId, 
            src: null, 
            status: 'loading',
            clothingItem: clothingItem,
            modelFile: modelImage.file,
        }, ...prev]);
        setError(null);

        try {
            const modelBase64 = modelImage.src.split(',')[1];
            const clothingBase64 = clothingItem.src.split(',')[1];

            const resultBase64 = await generateOutfit(modelBase64, modelImage.file.type, clothingBase64, clothingItem.file.type);
            const resultSrc = `data:image/png;base64,${resultBase64}`;

            setGeneratedOutfits(prev =>
                prev.map(outfit =>
                    outfit.id === newOutfitId ? { ...outfit, src: resultSrc, status: 'done' } : outfit
                )
            );
        } catch (err) {
            console.error("Outfit generation failed:", err);
            setError("Sorry, we couldn't generate the outfit. Please try again.");
            setGeneratedOutfits(prev =>
                prev.map(outfit =>
                    outfit.id === newOutfitId ? { ...outfit, status: 'error' } : outfit
                )
            );
        }
    }, [modelImage]);

    const handleRerunOutfit = useCallback(async (outfitId: string) => {
        const outfitToRerun = generatedOutfits.find(o => o.id === outfitId);
        if (!outfitToRerun) return;

        setGeneratedOutfits(prev => 
            prev.map(o => o.id === outfitId ? { ...o, status: 'loading', src: null } : o)
        );
        setError(null);

        try {
            const modelBase64Str = await fileToBase64(outfitToRerun.modelFile);
            const modelBase64 = modelBase64Str.split(',')[1];
            const clothingBase64 = outfitToRerun.clothingItem.src.split(',')[1];

            const resultBase64 = await generateOutfit(
                modelBase64,
                outfitToRerun.modelFile.type,
                clothingBase64,
                outfitToRerun.clothingItem.file.type
            );
            const resultSrc = `data:image/png;base64,${resultBase64}`;

            setGeneratedOutfits(prev =>
                prev.map(outfit =>
                    outfit.id === outfitId ? { ...outfit, src: resultSrc, status: 'done' } : outfit
                )
            );
        } catch (err) {
            console.error("Outfit rerun failed:", err);
            setError("Sorry, we couldn't regenerate the outfit. Please try again.");
            setGeneratedOutfits(prev =>
                prev.map(outfit =>
                    outfit.id === outfitId ? { ...outfit, status: 'error' } : outfit
                )
            );
        }
    }, [generatedOutfits]);


    const handleDragStart = (item: WardrobeItem) => {
        setDraggedItem(item);
    };

    const handleDrop = () => {
        if (draggedItem) {
            handleGenerateOutfit(draggedItem);
            setDraggedItem(null);
        }
    };

    // Lightbox Handlers
    const successfulOutfits = generatedOutfits.filter(o => o.status === 'done' && o.src);
    
    const handleOpenLightbox = (clickedId: string) => {
        const index = successfulOutfits.findIndex(outfit => outfit.id === clickedId);
        if (index !== -1) {
            setCurrentLightboxIndex(index);
            setIsLightboxOpen(true);
        }
    };

    const handleCloseLightbox = () => {
        setIsLightboxOpen(false);
        setCurrentLightboxIndex(null);
    };

    const handleShowNextImage = () => {
        if (currentLightboxIndex !== null) {
            const nextIndex = (currentLightboxIndex + 1) % successfulOutfits.length;
            setCurrentLightboxIndex(nextIndex);
        }
    };

    const handleShowPrevImage = () => {
        if (currentLightboxIndex !== null) {
            const prevIndex = (currentLightboxIndex - 1 + successfulOutfits.length) % successfulOutfits.length;
            setCurrentLightboxIndex(prevIndex);
        }
    };


    return (
        <div className="flex w-full min-h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
            {/* Left Panel */}
            <aside className={`flex-shrink-0 bg-white border-r border-slate-200 flex flex-col gap-8 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-[380px] p-6' : 'w-0 p-0 border-r-0'}`}>
                 <div className={`transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                    <h1 className="text-3xl font-bold text-slate-900">虚拟试衣</h1>
                    <div className="flex flex-col gap-8 mt-8">
                        <ModelZone
                            modelImage={modelImage?.src}
                            onModelUpload={handleModelUpload}
                        />
                        <Wardrobe
                            items={wardrobeItems}
                            onWardrobeUpload={handleWardrobeUpload}
                            onDragStart={handleDragStart}
                            onDeleteItem={handleWardrobeItemDelete}
                        />
                    </div>
                </div>
            </aside>

            {/* Right Panel */}
            <main className="flex-grow p-8 relative transition-all duration-300 ease-in-out">
                 <button 
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                    className="absolute top-1/2 -left-4 z-10 transform -translate-y-1/2 w-8 h-16 bg-white border-y border-r border-slate-200 rounded-r-full flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-300 transition-all shadow-sm"
                    aria-label={isSidebarOpen ? "收起侧边栏" : "展开侧边栏"}
                >
                    {isSidebarOpen ? <ChevronLeftIcon className="w-5 h-5" /> : <ChevronRightIcon className="w-5 h-5" />}
                 </button>
                <Canvas 
                    generatedOutfits={generatedOutfits} 
                    onDrop={handleDrop}
                    onDeleteOutfit={handleGeneratedOutfitDelete}
                    onPreviewOutfit={handleOpenLightbox}
                    onRerunOutfit={handleRerunOutfit}
                />
                {error && (
                    <div className="fixed bottom-5 right-5 bg-red-500 text-white p-4 rounded-lg shadow-lg" role="alert">
                        <p>{error}</p>
                        <button onClick={() => setError(null)} className="absolute top-1 right-2 text-lg">&times;</button>
                    </div>
                )}
            </main>

            {isLightboxOpen && currentLightboxIndex !== null && successfulOutfits[currentLightboxIndex] && (
                <Lightbox
                    src={successfulOutfits[currentLightboxIndex].src!}
                    onClose={handleCloseLightbox}
                    onNext={handleShowNextImage}
                    onPrev={handleShowPrevImage}
                    hasNext={successfulOutfits.length > 1}
                    hasPrev={successfulOutfits.length > 1}
                />
            )}
        </div>
    );
};

export default App;
