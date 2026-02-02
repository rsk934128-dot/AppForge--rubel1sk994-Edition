"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trash2, Plus, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ResponseData = {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: any;
};

type Header = {
    id: number;
    key: string;
    value: string;
}

export function ApiTester() {
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("");
  const [headers, setHeaders] = useState<Header[]>([{id: 1, key: "", value: "" }]);
  const [body, setBody] = useState("");

  const addHeader = () => {
    setHeaders([...headers, { id: Date.now(), key: "", value: "" }]);
  };

  const removeHeader = (id: number) => {
    setHeaders(headers.filter(h => h.id !== id));
  };

  const updateHeaderKey = (id: number, newKey: string) => {
    setHeaders(headers.map(h => h.id === id ? { ...h, key: newKey } : h));
  };
  
  const updateHeaderValue = (id: number, newValue: string) => {
    setHeaders(headers.map(h => h.id === id ? { ...h, value: newValue } : h));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setResponse(null);
    setError(null);

    if (!url) {
        setError("URL is required.");
        setIsLoading(false);
        return;
    }
    
    try {
        new URL(url);
    } catch(e) {
        setError("Please enter a valid URL.");
        setIsLoading(false);
        return;
    }

    try {
      const requestHeaders = new Headers();
      headers.forEach(header => {
        if (header.key) {
          requestHeaders.append(header.key, header.value);
        }
      });

      const res = await fetch(url, {
        method,
        headers: requestHeaders,
        body: method !== 'GET' ? body : undefined,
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2">
                 <Select onValueChange={setMethod} defaultValue={method}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="Method" />
                    </SelectTrigger>
                  <SelectContent>
                    {["GET", "POST", "PUT", "PATCH", "DELETE"].map(m => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex-1 space-y-2">
                    <Input placeholder="https://api.example.com/data" value={url} onChange={e => setUrl(e.target.value)} />
                    {error && !response && <p className="text-sm font-medium text-destructive">{error}</p>}
                </div>
              </div>

              <Tabs defaultValue="headers">
                <TabsList>
                  <TabsTrigger value="headers">Headers</TabsTrigger>
                  <TabsTrigger value="body">Body</TabsTrigger>
                </TabsList>
                <TabsContent value="headers" className="space-y-2 pt-2">
                  {headers.map((header) => (
                    <div key={header.id} className="flex gap-2 items-center">
                       <Input placeholder="Key" value={header.key} onChange={e => updateHeaderKey(header.id, e.target.value)} className="font-code" />
                       <Input placeholder="Value" value={header.value} onChange={e => updateHeaderValue(header.id, e.target.value)} className="font-code" />
                      <Button type="button" variant="ghost" size="icon" onClick={() => removeHeader(header.id)} disabled={headers.length <=1}>
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" onClick={addHeader}>
                    <Plus className="mr-2 size-4" /> Add Header
                  </Button>
                </TabsContent>
                <TabsContent value="body" className="pt-2">
                   <Textarea placeholder="Request body (e.g., JSON)" className="min-h-[150px] font-code" value={body} onChange={e => setBody(e.target.value)} />
                </TabsContent>
              </Tabs>
              
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="animate-spin" /> : "Send Request"}
              </Button>
            </form>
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
          {error && !response && <div className="text-destructive font-mono text-sm p-4 bg-destructive/10 rounded-md">{error}</div>}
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
