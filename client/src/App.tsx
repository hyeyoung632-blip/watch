import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import Home from "@/pages/Home";
import Statistics from "@/pages/Statistics";
import NotFound from "@/pages/not-found";
import { Home as HomeIcon, BarChart3 } from "lucide-react";

function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="border-b bg-card">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex gap-2">
          <Link href="/">
            <Button
              variant={location === "/" ? "default" : "ghost"}
              className="gap-2"
              data-testid="nav-home"
            >
              <HomeIcon className="h-4 w-4" />
              학습하기
            </Button>
          </Link>
          <Link href="/statistics">
            <Button
              variant={location === "/statistics" ? "default" : "ghost"}
              className="gap-2"
              data-testid="nav-statistics"
            >
              <BarChart3 className="h-4 w-4" />
              통계
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="border-t bg-card mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <p className="text-center text-sm text-muted-foreground" data-testid="text-footer">
          Created & Shared by HYEYOUNG KO
        </p>
      </div>
    </footer>
  );
}

function Router() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navigation />
      <div className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/statistics" component={Statistics} />
          <Route component={NotFound} />
        </Switch>
      </div>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
