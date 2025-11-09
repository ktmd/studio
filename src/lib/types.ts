
import type { Timestamp } from 'firebase/firestore';

export interface JournalEntry {
  id: string;
  plantName: string;
  notes: string;
  photoUrl: string;
  imageHint?: string;
  createdDate: Timestamp;
}
