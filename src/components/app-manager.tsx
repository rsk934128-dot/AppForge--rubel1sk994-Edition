"use client";

import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Label } from "@/components/ui/label";

export function AppManager() {
  const [appUrl, setAppUrl] = useState("https://jwt.io/");
  const [inputValue, setInputValue] = useState("https://jwt.io/");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      new URL(inputValue);
      setAppUrl(inputValue);
      setError("");
    } catch (_) {
      setError("Please enter a valid URL.");
    }
  }


  return (
    <div className="grid lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Link Application</CardTitle>
            <CardDescription>
              Enter the URL of your web app to see a live preview.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
               <div className="space-y-2">
                <Label htmlFor="url">App URL</Label>
                <Input
                  id="url"
                  placeholder="https://example.com"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                />
                {error && <p className="text-sm font-medium text-destructive">{error}</p>}
              </div>
              <Button type="submit">Load Preview</Button>
            </form>
          </CardContent>
        </Card>
         <div className="bg-accent/20 border-l-4 border-accent/80 p-4 rounded-r-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-accent" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-accent-foreground/80">
                  Note: Some websites may not load in an iframe due to security policies (X-Frame-Options).
                </p>
              </div>
            </div>
          </div>
      </div>
      <div className="lg:col-span-2">
        <Card className="h-[70vh]">
          <CardHeader>
            <CardTitle>Live Preview</CardTitle>
            <CardDescription>
              A live preview of your linked application.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[calc(100%-88px)] p-0">
            {appUrl ? (
              <iframe
                src={appUrl}
                title="Live Preview"
                className="w-full h-full border-0 rounded-b-lg"
                sandbox="allow-scripts allow-same-origin"
                key={appUrl}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Enter a URL to see a preview.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
