
import data from './placeholder-images.json';
import { JournalEntry } from './types';
import { Timestamp } from 'firebase/firestore';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

// This is now just for seeding if needed, but the app uses Firestore.
export const PlaceHolderEntries: Omit<JournalEntry, 'id' | 'createdDate'>[] = data.placeholderImages.map(p => ({
  plantName: p.description,
  notes: `This ${p.description.toLowerCase()} is thriving in the morning sun. Remember to water every two days.`,
  photoUrl: p.imageUrl,
  imageHint: p.imageHint,
}));
