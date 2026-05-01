import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { CurrencySelector } from "./CurrencySelector";
import { OnboardingModal } from "./onboarding/OnboardingModal";

export const AppLayout = () => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl">
            <SidebarTrigger className="md:hidden" />
            <span className="font-display text-base font-bold md:hidden">Finware</span>
            <div className="ml-auto flex items-center gap-2">
              <CurrencySelector />
            </div>
          </header>
          <main className="flex-1 animate-fade-in">
            <Outlet />
          </main>
        </div>
        <OnboardingModal />
      </div>
    </SidebarProvider>
  );
};
