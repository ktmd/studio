
'use client';

import { Header } from '@/components/header';
import { EntryForm } from '@/components/entry-form';
import { Gallery } from '@/components/gallery';
import { Separator } from '@/components/ui/separator';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import type { JournalEntry } from '@/lib/types';
import { collection, query, orderBy } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const entriesCollection = useMemoFirebase(() => {
    if (!user?.uid || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'gardenEntries'),
      orderBy('createdDate', 'desc')
    );
  }, [user?.uid, firestore]);

  const { data: entries, isLoading, error } = useCollection<Omit<JournalEntry, 'id'>>(entriesCollection);
  
  if (isUserLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <section id="entry-form" className="mb-12">
          <EntryForm />
        </section>
        <Separator className="my-8" />
        <section id="gallery">
           <h2 className="text-3xl font-bold font-headline tracking-tight mb-8 text-center">Garden Gallery</h2>
          <Gallery entries={entries || []} isLoading={isLoading || isUserLoading} />
        </section>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Verdant Vista. All rights reserved.</p>
      </footer>
    </div>
  );
}
