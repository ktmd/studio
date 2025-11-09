
import Image from 'next/image';
import type { JournalEntry } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface GalleryProps {
  entries: JournalEntry[];
}

export function Gallery({ entries }: GalleryProps) {
  if (entries.length === 0) {
    return (
      <div className="text-center text-muted-foreground mt-8">
        <p>Your garden journal is empty. Add your first entry!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {entries.map((entry) => (
        <Card key={entry.id} className="overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">{entry.plantName}</CardTitle>
          </CardHeader>
          <div className="relative w-full aspect-video">
            <Image
              src={entry.imageUrl}
              alt={entry.plantName}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              data-ai-hint={entry.imageHint}
            />
          </div>
          <CardContent className="pt-4 flex-grow">
            <CardDescription>{entry.notes}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
