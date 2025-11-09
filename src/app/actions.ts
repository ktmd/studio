
'use server'

import { revalidatePath } from 'next/cache'
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref, uploadString, getDownloadURL } from "firebase/storage";
import { getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';

// Helper to initialize Firebase and get service instances for server-side actions.
function getFirebaseInstances() {
  if (!getApps().length) {
    initializeApp(firebaseConfig);
  }
  const app = getApps()[0];
  const firestore = getFirestore(app);
  const storage = getStorage(app);
  return { firestore, storage };
}

export async function saveEntry(prevState: any, formData: FormData) {
  const { firestore, storage } = getFirebaseInstances();
  
  const userId = formData.get('userId') as string;

  if (!userId) {
    return { success: false, error: "User not authenticated." };
  }

  const plantName = formData.get('plantName') as string;
  const notes = formData.get('notes') as string;
  const photoDataUrl = formData.get('photo') as string;
  const photoName = formData.get('photoName') as string;

  
  if (!plantName || !notes || !photoDataUrl || !photoName) {
    return { success: false, error: "Missing required fields." };
  }
  

  try {
    // 1. Upload photo to Cloud Storage from data URL
    const photoId = `${Date.now()}-${photoName}`;
    const storageRef = ref(storage, `users/${userId}/${photoId}`);
    
    // Extract the Base64 part from the data URL
    const base64Data = photoDataUrl.split(',')[1];
    
    const uploadResult = await uploadString(storageRef, base64Data, 'base64');
    const photoUrl = await getDownloadURL(uploadResult.ref);

    // 2. Save entry to Firestore
    await addDoc(collection(firestore, "users", userId, "gardenEntries"), {
      plantName,
      notes,
      photoUrl,
      createdDate: serverTimestamp(),
    });
    
  } catch (e) {
    console.error("Error adding document: ", e);
    // Handle the error appropriately
    return { success: false, error: (e as Error).message };
  }

  revalidatePath('/');
  return { success: true, message: `Entry for "${plantName}" has been saved.` };
}
