"use client";

import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from '@/components/ui/scroll-area';

type Log = {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
};

const dummyMessages = [
  "Initializing AppForge services...",
  "User rubel1sk994 authenticated successfully.",
  "Loading module: API Tester.",
  "GET request to /api/users completed in 24ms.",
  "WARN: High memory usage detected: 89%.",
  "ERROR: Failed to connect to database: timeout.",
  "JWT token decoded.",
  "Live preview for https://react.dev loaded.",
  "Log stream connected.",
  "Configuration file loaded.",
];

export function LogsViewer() {
  const [logs, setLogs] = useState<Log[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const generateLog = () => {
      const level = ['INFO', 'WARN', 'ERROR'][Math.floor(Math.random() * 3)] as Log['level'];
      const message = dummyMessages[Math.floor(Math.random() * dummyMessages.length)];
      return {
        timestamp: new Date().toISOString(),
        level,
        message,
      };
    };

    const interval = setInterval(() => {
      setLogs(prevLogs => [...prevLogs, generateLog()].slice(-100)); // Keep last 100 logs
    }, 2000); // Add a new log every 2 seconds

    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
      // scroll to bottom
      if (scrollAreaRef.current) {
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
      }
  }, [logs]);

  const getBadgeVariant = (level: Log['level']) => {
    switch (level) {
      case 'ERROR':
        return 'destructive';
      case 'WARN':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Real-time Logs</CardTitle>
        <CardDescription>
          Live stream of application events and logs.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px] w-full rounded-md border p-4 bg-muted/50" ref={scrollAreaRef}>
          <div className="font-mono text-sm space-y-2">
            {logs.length > 0 ? logs.map((log, index) => (
              <div key={index} className="flex items-start gap-4">
                <span className="text-muted-foreground">{new Date(log.timestamp).toLocaleTimeString()}</span>
                <Badge variant={getBadgeVariant(log.level)} className="w-14 justify-center">{log.level}</Badge>
                <p className="flex-1 break-all">{log.message}</p>
              </div>
            )) : <p className="text-muted-foreground">Waiting for logs...</p>}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
