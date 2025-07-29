
"use client";

import { useState } from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AppForgeLogo } from "@/components/icons";
import {
  Rocket,
  Code,
  FileText,
  Activity,
  Download,
  Settings,
  LogOut,
  ChevronDown,
  Shield,
} from "lucide-react";
import { AppManager } from "@/components/app-manager";
import { ApiTester } from "@/components/api-tester";
import { JwtDebugger } from "@/components/jwt-debugger";
import { LogsViewer } from "@/components/logs-viewer";
import { UsageReport } from "@/components/usage-report";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SurfaceSifter } from "@/components/surface-sifter";
import { SettingsPage } from "@/components/settings-page";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

type ActiveView = "app-manager" | "api-tester" | "jwt-debugger" | "surface-sifter" | "logs" | "reports";

const menuItems = [
  { id: "app-manager", icon: Rocket, label: "Manage Apps" },
  { id: "api-tester", icon: Code, label: "API Tester" },
  { id: "jwt-debugger", icon: FileText, label: "JWT Debugger" },
  { id: "surface-sifter", icon: Shield, label: "Surface Sifter" },
  { id: "logs", icon: Activity, label: "Real-time Logs" },
  { id: "reports", icon: Download, label: "Usage Reports" },
] as const;

export default function Home() {
  const [activeView, setActiveView] = useState<ActiveView>("surface-sifter");

  const renderContent = () => {
    switch (activeView) {
      case "app-manager":
        return <AppManager />;
      case "api-tester":
        return <ApiTester />;
      case "jwt-debugger":
        return <JwtDebugger />;
      case "surface-sifter":
        return <SurfaceSifter />;
      case "logs":
        return <LogsViewer />;
      case "reports":
        return <UsageReport />;
      default:
        return <AppManager />;
    }
  };
  
  const getPageTitle = () => {
    return menuItems.find(item => item.id === activeView)?.label || "Dashboard";
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3">
            <AppForgeLogo className="size-8 text-primary" />
            <div className="flex flex-col">
              <span className="text-lg font-semibold tracking-tight font-headline">AppForge</span>
              <span className="text-xs text-muted-foreground -mt-1">rubel1sk994 Edition</span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map(item => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton onClick={() => setActiveView(item.id)} isActive={activeView === item.id}>
                  <item.icon />
                  {item.label}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
           <Dialog>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="w-full justify-start gap-3 px-2">
                    <Avatar className="size-8">
                      <AvatarImage src="https://github.com/rubel1sk.png" alt="@rubel1sk994" />
                      <AvatarFallback>R</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col items-start">
                      <span className="text-sm font-medium">rubel1sk994</span>
                      <span className="text-xs text-muted-foreground">AppForge Warrior</span>
                    </div>
                    <ChevronDown className="ml-auto size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 mb-2" side="top" align="start">
                  <DialogTrigger asChild>
                    <DropdownMenuItem>
                      <Settings className="mr-2 size-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                  </DialogTrigger>
                  <DropdownMenuItem>
                    <LogOut className="mr-2 size-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <SettingsPage />
              </DialogContent>
            </Dialog>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-4 border-b bg-card/80 sticky top-0 z-10 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="md:hidden" />
              <h1 className="text-xl font-semibold font-headline">{getPageTitle()}</h1>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="mr-2" />
                  Settings
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <SettingsPage />
              </DialogContent>
            </Dialog>
        </header>
        <main className="p-4 md:p-6">
          {renderContent()}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
