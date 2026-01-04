import { Moon, Sun, Shield } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "./ui-elements";
import { useLocation } from "wouter";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [, setLocation] = useLocation();

  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-[100]">
      <Button
        variant="outline"
        size="icon"
        className="rounded-full w-12 h-12 bg-background/80 backdrop-blur-md border-border shadow-xl hover-elevate"
        onClick={() => setLocation("/admin")}
        title="Admin Dashboard"
      >
        <Shield className="w-5 h-5" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="rounded-full w-12 h-12 bg-background/80 backdrop-blur-md border-border shadow-xl hover-elevate"
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        title="Toggle Theme"
      >
        {theme === "light" ? (
          <Moon className="w-5 h-5" />
        ) : (
          <Sun className="w-5 h-5" />
        )}
      </Button>
    </div>
  );
}
