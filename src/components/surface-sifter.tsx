
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { siftSurface } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Terminal, Shield, ShieldAlert, ShieldCheck, Info } from "lucide-react";
import type { SurfaceSifterOutput } from "@/ai/flows/surface-sifter";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const formSchema = z.object({
  url: z.string().url("A valid URL is required."),
});

type SecurityFinding = SurfaceSifterOutput["analysis"][0];

const analysisIcons: Record<SecurityFinding["level"], React.ReactNode> = {
  info: <Info className="h-5 w-5 text-blue-400" />,
  warning: <ShieldAlert className="h-5 w-5 text-yellow-400" />,
  critical: <Shield className="h-5 w-5 text-red-500" />,
  good: <ShieldCheck className="h-5 w-5 text-green-500" />,
};

const analysisColors: Record<SecurityFinding["level"], string> = {
  info: "border-blue-400/30 bg-blue-900/10",
  warning: "border-yellow-400/30 bg-yellow-900/10",
  critical: "border-red-500/30 bg-red-900/10",
  good: "border-green-500/30 bg-green-900/10",
};

export function SurfaceSifter() {
  const [result, setResult] = useState<SurfaceSifterOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);

    const response = await siftSurface(values);

    if (response.success) {
      setResult(response.data);
    } else {
      setError(response.error);
    }
    setIsLoading(false);
  }
  
  const renderAnalysis = (title: string, analysis: SecurityFinding[]) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {analysis.length > 0 ? (
            analysis.map((finding, index) => (
              <div key={index} className={cn("flex items-start gap-4 rounded-lg border p-4", analysisColors[finding.level])}>
                <div className="flex-shrink-0 mt-0.5">
                  {analysisIcons[finding.level]}
                </div>
                <div className="flex-1">
                  <p className="font-semibold capitalize text-foreground">{finding.message}</p>
                  {finding.details && <p className="text-sm text-muted-foreground mt-1 font-mono">{finding.details}</p>}
                </div>
              </div>
            ))
          ) : (
            <div className="flex items-center gap-4 rounded-lg border p-4 border-muted/30 bg-muted/10">
              <Info className="h-5 w-5 text-muted-foreground" />
              <p className="text-muted-foreground">No specific headers found for this category.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Surface Sifter</CardTitle>
          <CardDescription>
            Analyze HTTP security headers of a web application for misconfigurations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target URL</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://example.com"
                        className="font-code"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sift Surface
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && (
         <div className="flex items-center justify-center p-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      )}

      {error && (
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <div className="space-y-6">
          {renderAnalysis("Content Security Policy (CSP)", result.analysis.filter(a => a.category === 'CSP'))}
          {renderAnalysis("CORS & Fetch Metadata", result.analysis.filter(a => a.category === 'CORS'))}
          {renderAnalysis("General Security Headers", result.analysis.filter(a => a.category === 'General'))}
          
          <Card>
            <CardHeader>
              <CardTitle>All Raw Headers</CardTitle>
            </CardHeader>
            <CardContent>
               <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                  <AccordionTrigger>View all headers received from the server</AccordionTrigger>
                  <AccordionContent>
                    <pre className="p-4 bg-muted rounded-md text-sm overflow-x-auto font-code">
                      {JSON.stringify(result.rawHeaders, null, 2)}
                    </pre>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>

        </div>
      )}
    </div>
  );
}

