import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button, Input, Card } from "@/components/ui-elements";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { format, parseISO } from "date-fns";
import { Calendar, ArrowLeft, Loader2, Lock } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AdminDashboard() {
  const [password, setPassword] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [error, setError] = useState(false);
  const [, setLocation] = useLocation();

  const { data: events, isLoading } = useQuery({
    queryKey: [api.events.list.path],
    queryFn: async () => {
      const res = await fetch(api.events.list.path);
      if (!res.ok) throw new Error("Failed to fetch events");
      return api.events.list.responses[200].parse(await res.json());
    },
    enabled: isAuthorized
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "jenna") {
      setIsAuthorized(true);
      setError(false);
    } else {
      setError(true);
      setPassword("");
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full p-8">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold">Admin Access</h1>
            <p className="text-muted-foreground">Please enter the administrator password.</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(false);
                  }}
                  autoFocus
                  className={error ? "border-destructive focus:ring-destructive/20" : ""}
                />
                {error && (
                  <p className="text-xs font-medium text-destructive animate-in fade-in slide-in-from-top-1">
                    Incorrect password. Please try again.
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full">
                Login
              </Button>
            </form>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-4">
            {(events as any[])?.map((event) => (
              <Card key={event.id} className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold">{event.title}</h3>
                    <p className="text-muted-foreground line-clamp-2">{event.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Created {format(parseISO(event.createdAt || ""), "MMM d, yyyy")}
                      </span>
                      <span>{event.possibleDates.length} possible dates</span>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setLocation(`/event/${event.id}?admin=true`)}
                  >
                    Manage
                  </Button>
                </div>
              </Card>
            ))}
            {events?.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No events found.
              </div>
            )}
          </div>
        )}
      </div>
      <ThemeToggle />
    </div>
  );
}
