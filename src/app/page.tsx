"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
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
  Activity,
  Download,
  Settings,
  LogOut,
  ChevronDown,
  Loader2,
  Flag,
} from "lucide-react";
import { AppManager } from "@/components/app-manager";
import { ApiTester } from "@/components/api-tester";
import { LogsViewer } from "@/components/logs-viewer";
import { UsageReport } from "@/components/usage-report";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SettingsPage } from "@/components/settings-page";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useUser, useAuth } from "@/firebase";
import { Roadmap } from "@/components/roadmap";

type ActiveView = "app-manager" | "api-tester" | "logs" | "reports" | "roadmap";

const menuItems = [
  { id: "app-manager", icon: Rocket, label: "Manage Apps" },
  { id: "api-tester", icon: Code, label: "API Tester" },
  { id: "logs", icon: Activity, label: "Real-time Logs" },
  { id: "reports", icon: Download, label: "Usage Reports" },
  { id: "roadmap", icon: Flag, label: "Roadmap & Vision" },
] as const;

export default function Home() {
  const { user, loading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [activeView, setActiveView] = useState<ActiveView>("app-manager");

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/login');
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case "app-manager":
        return <AppManager />;
      case "api-tester":
        return <ApiTester />;
      case "logs":
        return <LogsViewer />;
      case "reports":
        return <UsageReport />;
      case "roadmap":
        return <Roadmap />;
      default:
        return <AppManager />;
    }
  };
  
  const getPageTitle = () => {
    const activeItem = menuItems.find(item => item.id === activeView);
    return activeItem ? activeItem.label : "Dashboard";
  }

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background text-foreground">
        <Loader2 className="animate-spin text-primary size-8" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3">
            <AppForgeLogo className="size-8 text-primary" />
            <div className="flex flex-col">
              <span className="text-lg font-semibold tracking-tight font-headline">AppForge</span>
              <span className="text-xs text-muted-foreground">rubel1sk994 Edition</span>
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
                      {user.photoURL && <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />}
                      <AvatarFallback>{user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col items-start overflow-hidden">
                      <span className="text-sm font-medium truncate">{user.displayName || 'AppForge User'}</span>
                      <span className="text-xs text-muted-foreground truncate">{user.email}</span>
                    </div>
                    <ChevronDown className="ml-auto size-4 shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 mb-2" side="top" align="start">
                  <DialogTrigger asChild>
                    <DropdownMenuItem>
                      <Settings className="mr-2 size-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                  </DialogTrigger>
                  <DropdownMenuItem onClick={handleLogout}>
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
                <Button variant="outline" size="sm" className="hidden md:flex">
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
