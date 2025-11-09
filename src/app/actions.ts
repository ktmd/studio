
'use server'

import { revalidatePath } from 'next/cache'
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getFirestore } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getApp, getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';

// This is a server-side action. We need to initialize the admin SDK to interact with Firestore.
function getFirebaseInstances() {
  // Ensure Firebase is initialized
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
  const photo = formData.get('photo') as File;
  
  if (!plantName || !notes || !photo || photo.size === 0) {
    return { success: false, error: "Missing required fields." };
  }
  

  try {
    // 1. Upload photo to Cloud Storage
    const photoId = `${Date.now()}-${photo.name}`;
    const storageRef = ref(storage, `users/${userId}/${photoId}`);
    const uploadResult = await uploadBytes(storageRef, photo);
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
