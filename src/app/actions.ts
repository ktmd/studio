
'use server'

import { revalidatePath } from 'next/cache'
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getSdks } from '@/firebase';
import { initializeApp, getApps } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';

// This is a server-side action. We need to initialize the admin SDK to interact with Firestore.
function getFirestoreInstance() {
  // Ensure Firebase is initialized
  if (!getApps().length) {
    initializeApp(firebaseConfig);
  }
  // We can't use the client-side `useFirestore` hook here.
  // We need to get the firestore instance for the server.
  // The SDKs are initialized and memoized in the firebase/index.ts file, 
  // but those are for the client.
  const { firestore } = getSdks(getApps()[0]);
  return firestore;
}


export async function saveEntry(formData: FormData, userId: string) {
  const plantName = formData.get('plantName') as string;
  const notes = formData.get('notes') as string;
  
  if (!plantName || !notes || !userId) {
    console.error("Missing fields or userId");
    // In a real app, you might want to throw an error here.
    return;
  }
  
  const firestore = getFirestoreInstance();

  try {
    const docRef = await addDoc(collection(firestore, "users", userId, "gardenEntries"), {
      plantName,
      notes,
      // In a real app, you would handle file uploads and get a real photoURL
      photoUrl: `https://picsum.photos/seed/${Math.random().toString(36).substring(7)}/600/400`,
      createdDate: serverTimestamp(),
    });
    console.log("Document written with ID: ", docRef.id);
  } catch (e) {
    console.error("Error adding document: ", e);
    // Handle the error appropriately
  }

  revalidatePath('/');
}
