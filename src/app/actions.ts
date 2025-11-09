
'use server'

import { revalidatePath } from 'next/cache'
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getSdks } from '@/firebase';
import { initializeApp, getApps } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

// This is a server-side action. We need to initialize the admin SDK to interact with Firestore.
function getFirebaseInstances() {
  // Ensure Firebase is initialized
  if (!getApps().length) {
    initializeApp(firebaseConfig);
  }
  const app = getApps()[0];
  const { firestore } = getSdks(app);
  const storage = getStorage(app);
  return { firestore, storage };
}


export async function saveEntry(formData: FormData, userId: string) {
  const plantName = formData.get('plantName') as string;
  const notes = formData.get('notes') as string;
  const photo = formData.get('photo') as File;
  
  if (!plantName || !notes || !userId || !photo || photo.size === 0) {
    console.error("Missing fields, userId or photo");
    // In a real app, you might want to throw an error here.
    return { success: false, error: "Missing required fields." };
  }
  
  const { firestore, storage } = getFirebaseInstances();

  try {
    // 1. Upload photo to Cloud Storage
    const photoId = `${Date.now()}-${photo.name}`;
    const storageRef = ref(storage, `users/${userId}/${photoId}`);
    const uploadResult = await uploadBytes(storageRef, photo);
    const photoUrl = await getDownloadURL(uploadResult.ref);

    // 2. Save entry to Firestore
    const docRef = await addDoc(collection(firestore, "users", userId, "gardenEntries"), {
      plantName,
      notes,
      photoUrl,
      createdDate: serverTimestamp(),
    });
    console.log("Document written with ID: ", docRef.id);
  } catch (e) {
    console.error("Error adding document: ", e);
    // Handle the error appropriately
    return { success: false, error: (e as Error).message };
  }

  revalidatePath('/');
  return { success: true };
}
