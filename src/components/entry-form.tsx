
'use client';

import React, { useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveEntry } from '@/app/actions';
import { SubmitButton } from './submit-button';
import { UploadCloud } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useUser, useAuth } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

export function EntryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const handleAction = async (formData: FormData) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be signed in to save an entry.",
      });
      return;
    }
    await saveEntry(formData, user.uid);
    toast({
      title: "Entry Saved!",
      description: `Your entry for "${formData.get('plantName')}" has been saved.`,
    });
    formRef.current?.reset();
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-3xl font-headline">New Journal Entry</CardTitle>
        <CardDescription>Add a new plant to your garden journal.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={handleAction} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="plantName" className="text-lg">Plant Name</Label>
            <Input id="plantName" name="plantName" placeholder="e.g., Cherry Tomato" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-lg">Notes</Label>
            <Textarea id="notes" name="notes" placeholder="e.g., Planted on a sunny spot. Needs watering every 2 days." required rows={4} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="photo" className="text-lg">Photo</Label>
            <div className="flex items-center justify-center w-full">
                <label htmlFor="photo" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, GIF (MAX. 800x400px)</p>
                    </div>
                    <Input id="photo" name="photo" type="file" className="hidden" accept="image/*" />
                </label>
            </div> 
          </div>
          <SubmitButton className="w-full text-lg py-6" disabled={isUserLoading || !user}>
            Save Entry
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
