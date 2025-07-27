"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { debugJwtToken } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Terminal, Shield, ShieldAlert, ShieldCheck, Info } from "lucide-react";
import type { JwtDebuggerOutput } from "@/ai/flows/jwt-debugger";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  jwtToken: z.string().min(1, "JWT Token is required."),
});

type SecurityFinding = JwtDebuggerOutput["securityAnalysis"][0];

const analysisIcons: Record<SecurityFinding["level"], React.ReactNode> = {
  info: <Info className="h-5 w-5 text-blue-400" />,
  warning: <ShieldAlert className="h-5 w-5 text-yellow-400" />,
  critical: <Shield className="h-5 w-5 text-red-500" />,
};

const analysisColors: Record<SecurityFinding["level"], string> = {
  info: "border-blue-400/30 bg-blue-900/10",
  warning: "border-yellow-400/30 bg-yellow-900/10",
  critical: "border-red-500/30 bg-red-900/10",
}

export function JwtDebugger() {
  const [result, setResult] = useState<JwtDebuggerOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      jwtToken: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setResult(null);

    const response = await debugJwtToken(values);

    if (response.success) {
      setResult(response.data);
    } else {
      setError(response.error);
    }
    setIsLoading(false);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>JWT Debugger & Decoder</CardTitle>
          <CardDescription>
            Paste a JWT token to decode it and get an instant security analysis.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="jwtToken"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Encoded JWT Token</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOi..."
                        className="min-h-[120px] font-code"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Debug Token
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="text-primary"/>
                Security Analysis
              </CardTitle>
              <CardDescription>
                Automated security checks based on the decoded token.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {result.securityAnalysis.length > 0 ? (
                <div className="space-y-3">
                  {result.securityAnalysis.map((finding, index) => (
                    <div key={index} className={cn("flex items-start gap-4 rounded-lg border p-4", analysisColors[finding.level])}>
                      <div className="flex-shrink-0 mt-0.5">
                        {analysisIcons[finding.level]}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold capitalize text-foreground">{finding.level}</p>
                        <p className="text-muted-foreground">{finding.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-4 rounded-lg border border-green-400/30 bg-green-900/10 p-4">
                    <ShieldCheck className="h-5 w-5 text-green-400" />
                     <p className="text-muted-foreground">No common vulnerabilities detected.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Decoded Header</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="p-4 bg-muted rounded-md text-sm overflow-x-auto font-code">
                  {JSON.stringify(result.header, null, 2)}
                </pre>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Decoded Payload</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="p-4 bg-muted rounded-md text-sm overflow-x-auto font-code">
                  {JSON.stringify(result.payload, null, 2)}
                </pre>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
