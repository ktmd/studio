
import { Header } from '@/components/header';
import { EntryForm } from '@/components/entry-form';
import { Gallery } from '@/components/gallery';
import { getEntries } from '@/app/actions';
import { Separator } from '@/components/ui/separator';

export default async function Home() {
  const entries = await getEntries();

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
          <Gallery entries={entries} />
        </section>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Verdant Vista. All rights reserved.</p>
      </footer>
    </div>
  );
}
