
'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useFormState } from 'react-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveEntry } from '@/app/actions';
import { SubmitButton } from './submit-button';
import { UploadCloud } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useUser } from '@/firebase';
import Image from 'next/image';

const initialState = {
  success: false,
  error: null,
  message: '',
};

export function EntryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const [preview, setPreview] = useState<string | null>(null);
  const [state, formAction] = useFormState(saveEntry, initialState);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  useEffect(() => {
    if (state.success) {
      toast({
        title: "Entry Saved!",
        description: state.message,
      });
      formRef.current?.reset();
      setPreview(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else if (state.error) {
       toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: state.error,
      });
    }
  }, [state, toast]);

  const formActionWithUserId = (formData: FormData) => {
     if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be signed in to save an entry.",
      });
      return;
    }
    // This is a temporary workaround to pass the user ID to the server action
    // In a real app, you would get the user from the session on the server
    const headers = new Headers();
    headers.append('x-user-id', user.uid);

    fetch(formRef.current?.action || '', {
      method: 'POST',
      headers,
      body: formData,
    }).then(res => res.json()).then(newState => {
        if (newState.success) {
          toast({
            title: "Entry Saved!",
            description: newState.message,
          });
          formRef.current?.reset();
          setPreview(null);
          if(fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        } else if (newState.error) {
          toast({
            variant: "destructive",
            title: "Uh oh! Something went wrong.",
            description: newState.error,
          });
        }
    });

    formAction(formData);
  };
  
   const clientAction = async (formData: FormData) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not authenticated',
        description: 'You need to be logged in to create an entry.',
      });
      return;
    }

    // We need to create a new action that has the user id.
    const saveEntryWithUser = saveEntry.bind(null, { userId: user.uid });
    const [newState, trigger] = useFormState(saveEntryWithUser, initialState);
    
    formAction(formData);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-3xl font-headline">New Journal Entry</CardTitle>
        <CardDescription>Add a new plant to your garden journal.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={formAction} className="space-y-6">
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
                <label htmlFor="photo" className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted ${preview ? 'overflow-hidden' : ''}`}>
                    {preview ? (
                      <div className="relative w-full h-full">
                        <Image src={preview} alt="Selected plant" fill className="object-cover" />
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                          <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                          <p className="text-xs text-muted-foreground">PNG, JPG, GIF</p>
                      </div>
                    )}
                    <Input ref={fileInputRef} id="photo" name="photo" type="file" className="hidden" accept="image/*" onChange={handleFileChange} required/>
                </label>
            </div>
          </div>
           <input type="hidden" name="userId" value={user?.uid || ''} />
          <SubmitButton className="w-full text-lg py-6" disabled={isUserLoading || !user}>
            Save Entry
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
