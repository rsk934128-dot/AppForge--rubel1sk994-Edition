"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const apiTesterSchema = z.object({
  method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  url: z.string().url("Please enter a valid URL."),
  headers: z.array(z.object({
    key: z.string(),
    value: z.string(),
  })).optional(),
  body: z.string().optional(),
});

type ResponseData = {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: any;
};

export function ApiTester() {
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof apiTesterSchema>>({
    resolver: zodResolver(apiTesterSchema),
    defaultValues: {
      method: "GET",
      url: "",
      headers: [{ key: "", value: "" }],
      body: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "headers",
  });

  const onSubmit = async (values: z.infer<typeof apiTesterSchema>) => {
    setIsLoading(true);
    setResponse(null);
    setError(null);

    try {
      const headers = new Headers();
      values.headers?.forEach(header => {
        if (header.key) {
          headers.append(header.key, header.value);
        }
      });

      const res = await fetch(values.url, {
        method: values.method,
        headers,
        body: values.method !== 'GET' ? values.body : undefined,
      });

      const responseBody = await res.json().catch(() => res.text());
      const responseHeaders: Record<string, string> = {};
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      setResponse({
        status: res.status,
        statusText: res.statusText,
        headers: responseHeaders,
        body: responseBody,
      });
    } catch (e: any) {
      setError(e.message || "An error occurred while fetching.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-start">
      <Card>
        <CardHeader>
          <CardTitle>API Tester</CardTitle>
          <CardDescription>
            Craft and send HTTP requests to test your APIs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="flex gap-2">
                <FormField
                  control={form.control}
                  name="method"
                  render={({ field }) => (
                    <FormItem>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["GET", "POST", "PUT", "PATCH", "DELETE"].map(method => (
                            <SelectItem key={method} value={method}>{method}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input placeholder="https://api.example.com/data" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Tabs defaultValue="headers">
                <TabsList>
                  <TabsTrigger value="headers">Headers</TabsTrigger>
                  <TabsTrigger value="body">Body</TabsTrigger>
                </TabsList>
                <TabsContent value="headers" className="space-y-2 pt-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-center">
                      <FormField
                        control={form.control}
                        name={`headers.${index}.key`}
                        render={({ field }) => (
                           <Input placeholder="Key" {...field} className="font-code" />
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`headers.${index}.value`}
                        render={({ field }) => (
                           <Input placeholder="Value" {...field} className="font-code" />
                        )}
                      />
                      <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={() => append({ key: "", value: "" })}>
                    <Plus className="mr-2 size-4" /> Add Header
                  </Button>
                </TabsContent>
                <TabsContent value="body" className="pt-2">
                   <FormField
                    control={form.control}
                    name="body"
                    render={({ field }) => (
                      <Textarea placeholder="Request body (e.g., JSON)" className="min-h-[150px] font-code" {...field} />
                    )}
                  />
                </TabsContent>
              </Tabs>
              
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="animate-spin" /> : "Send Request"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Response</CardTitle>
          <CardDescription>
            The server's response will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading && <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin text-primary" /></div>}
          {error && <div className="text-destructive font-mono text-sm p-4 bg-destructive/10 rounded-md">{error}</div>}
          {response && (
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Status:</span>
                  <Badge variant={response.status >= 200 && response.status < 400 ? 'secondary' : 'destructive'}>
                    {response.status} {response.statusText}
                  </Badge>
                </div>
              </div>
              <Tabs defaultValue="body">
                <TabsList>
                  <TabsTrigger value="body">Body</TabsTrigger>
                  <TabsTrigger value="headers">Headers</TabsTrigger>
                </TabsList>
                <TabsContent value="body">
                  <pre className="mt-2 p-4 bg-muted rounded-md text-sm overflow-auto h-64 font-code">
                    {typeof response.body === 'object' ? JSON.stringify(response.body, null, 2) : response.body}
                  </pre>
                </TabsContent>
                <TabsContent value="headers">
                  <pre className="mt-2 p-4 bg-muted rounded-md text-sm overflow-auto h-64 font-code">
                    {JSON.stringify(response.headers, null, 2)}
                  </pre>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
