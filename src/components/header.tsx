
'use client';

import { Logo } from './logo';
import { useUser } from '@/firebase';
import { Button } from './ui/button';
import { getAuth, signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

export function Header() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  const handleSignOut = async () => {
    const auth = getAuth();
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <Logo />
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold font-headline tracking-tight text-foreground sm:text-3xl">
            Garden Journal
          </h1>
          {user && !isUserLoading && (
             <Button variant="outline" onClick={handleSignOut}>Sign Out</Button>
          )}
        </div>
      </div>
    </header>
  );
}
