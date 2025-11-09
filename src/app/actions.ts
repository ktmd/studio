
'use server'

import { revalidatePath } from 'next/cache'
import type { JournalEntry } from '@/lib/types'
import { PlaceHolderImages } from '@/lib/placeholder-images'
import { toast } from '@/hooks/use-toast'

// In a real application, this would be a database.
const initialJournalEntries: JournalEntry[] = PlaceHolderImages.map(p => ({
  id: p.id,
  plantName: p.description,
  notes: `This ${p.description.toLowerCase()} is thriving in the morning sun. Remember to water every two days.`,
  imageUrl: p.imageUrl,
  imageHint: p.imageHint,
}));

let journalEntries: JournalEntry[] = [...initialJournalEntries];

export async function getEntries(): Promise<JournalEntry[]> {
  // Add a delay to simulate network latency
  await new Promise(resolve => setTimeout(resolve, 500));
  return Promise.resolve(journalEntries);
}

export async function saveEntry(formData: FormData) {
  const plantName = formData.get('plantName') as string;
  const notes = formData.get('notes') as string;
  
  if (!plantName || !notes) {
    // In a real app with form validation, you'd return an error state.
    console.error("Missing fields");
    return;
  }
  
  // Simulate file upload and getting a URL
  // In a real app, you would upload the file from formData.get('photo') to a cloud storage service.
  const newEntry: JournalEntry = {
    id: new Date().toISOString(),
    plantName,
    notes,
    imageUrl: `https://picsum.photos/seed/${Math.random().toString(36).substring(7)}/600/400`,
    imageHint: 'garden plant'
  };

  journalEntries.unshift(newEntry);

  revalidatePath('/');
}
