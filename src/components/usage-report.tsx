"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function UsageReport() {
    const { toast } = useToast();

    const handleDownload = () => {
        // In a real app, you would trigger a file download here.
        // For example, by creating a blob and a temporary link.
        const csvContent = "data:text/csv;charset=utf-8,Date,API Calls,App Loads\n2023-10-26,150,32\n2023-10-27,210,45\n";
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "appforge-usage-report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast({
            title: "Report Generated",
            description: "Your usage report download has started.",
        });
    };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Usage Reports</CardTitle>
        <CardDescription>
          Download detailed reports of your application's usage and performance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-start gap-4">
            <p>Generate and download a CSV report of your account activity.</p>
            <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download Usage Report (.csv)
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
