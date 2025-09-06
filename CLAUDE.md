# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- **Start development server**: `npm run dev`
- **Build for production**: `npm run build`
- **Preview production build**: `npm run preview`
- **Install dependencies**: `npm install`

## Environment Setup

The app requires a Gemini API key to function:
1. Set `GEMINI_API_KEY` in `.env.local` to your actual Gemini API key
2. The placeholder value `PLACEHOLDER_API_KEY` must be replaced for the app to work

## Architecture Overview

This is a React-based virtual try-on application that uses Google's Gemini AI to generate outfit visualizations.

### Core Flow
1. **Model Upload**: User uploads a photo of themselves (ModelZone component)
2. **Wardrobe Management**: User uploads clothing items (Wardrobe component) 
3. **Outfit Generation**: Drag clothing onto Canvas or click to generate try-on using Gemini API
4. **Results Display**: Generated outfits shown in Canvas with lightbox preview

### Key Data Structures
- `WardrobeItem`: Represents clothing items with id, File object, and base64 src
- `GeneratedOutfit`: Tracks outfit generation with status ('loading'|'done'|'error'), associated clothing item, and model file

### API Integration
- Uses `@google/genai` package to call Gemini 2.5 Flash Image Preview model
- `generateOutfit()` in `services/geminiService.ts` handles the AI image generation
- Takes model and clothing images as base64, returns generated try-on image

### Component Structure
- `App.tsx`: Main component managing all state and coordinating between child components
- `ModelZone`: Handles model photo upload and display
- `Wardrobe`: Manages clothing item uploads and displays items as draggable cards
- `Canvas`: Main workspace showing generated outfits with drag-and-drop support
- `Lightbox`: Full-screen preview for generated outfit images

### State Management
All state is managed in the main App component using React hooks - no external state management library is used. Key state includes:
- `modelImage`: Currently uploaded model photo
- `wardrobeItems`: Array of uploaded clothing items
- `generatedOutfits`: Array of generated try-on results with their status

### File Handling
- `utils/fileUtils.ts` contains `fileToBase64()` utility for converting File objects to base64 strings
- All images are processed as base64 for API compatibility