export interface WardrobeItem {
  id: string;
  file: File;
  src: string;
}

export interface GeneratedOutfit {
  id: string;
  src: string | null;
  status: 'loading' | 'done' | 'error';
  clothingItem: WardrobeItem;
  modelFile: File;
}