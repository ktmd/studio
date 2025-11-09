
'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useActionState } from 'react';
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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [state, formAction] = useActionState(saveEntry, initialState);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
      setSelectedFile(null);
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
      setSelectedFile(null);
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
  

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be signed in to save an entry.",
      });
      return;
    }
    if (!selectedFile || !preview) {
        toast({
            variant: "destructive",
            title: "Missing Photo",
            description: "Please select a photo to upload.",
        });
        return;
    }

    const formData = new FormData(event.currentTarget);
    formData.append('userId', user.uid);
    formData.append('photo', preview);
    formData.append('photoName', selectedFile.name);
    
    formAction(formData);
  };


  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="text-3xl font-headline">New Journal Entry</CardTitle>
        <CardDescription>Add a new plant to your garden journal.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="plantName" className="text-lg">Plant Name</Label>
            <Input id="plantName" name="plantName" placeholder="e.g., Cherry Tomato" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-lg">Notes</Label>
            <Textarea id="notes" name="notes" placeholder="e.g., Planted on a sunny spot. Needs watering every 2 days." required rows={4} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="photo-upload" className="text-lg">Photo</Label>
             <div className="flex items-center justify-center w-full">
                <label htmlFor="photo-upload" className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted ${preview ? 'overflow-hidden' : ''}`}>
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
                    <Input ref={fileInputRef} id="photo-upload" name="photo-upload-input" type="file" className="hidden" accept="image/*" onChange={handleFileChange} required/>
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
