
import Image from 'next/image';
import type { JournalEntry } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface GalleryProps {
  entries: Omit<JournalEntry, 'id'>[];
  isLoading: boolean;
}

export function Gallery({ entries, isLoading }: GalleryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="overflow-hidden shadow-md flex flex-col">
            <CardHeader>
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <div className="relative w-full aspect-video">
              <Skeleton className="h-full w-full" />
            </div>
            <CardContent className="pt-4 flex-grow space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="text-center text-muted-foreground mt-8">
        <p>Your garden journal is empty. Add your first entry!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {entries.map((entry, index) => (
        <Card key={index} className="overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">{entry.plantName}</CardTitle>
          </CardHeader>
          <div className="relative w-full aspect-video">
            <Image
              src={entry.photoUrl}
              alt={entry.plantName}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              data-ai-hint={entry.imageHint || entry.plantName.toLowerCase().replace(' ', '')}
            />
          </div>
          <CardContent className="pt-4 flex-grow">
            <CardDescription>{entry.notes}</CardDescription>
             {entry.createdDate && (
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(entry.createdDate.seconds * 1000).toLocaleDateString()}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
