import React, { useState, useMemo } from "react";
import { useRoute } from "wouter";
import { useEvent, useEventAvailabilities, useAddAvailability } from "@/hooks/use-events";
import { Button, Input, Card, cn } from "@/components/ui-elements";
import { format, parseISO, isSameDay } from "date-fns";
import { Share2, Check, Copy, UserPlus, Users, Calendar as CalendarIcon, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export default function EventDetails() {
  const [, params] = useRoute("/event/:id");
  const eventId = params?.id || "";
  const { toast } = useToast();

  const { data: event, isLoading: eventLoading, error: eventError } = useEvent(eventId);
  const { data: availabilities, isLoading: availLoading } = useEventAvailabilities(eventId);
  const { mutate: addAvailability, isPending: isSubmitting } = useAddAvailability(eventId);

  // State for the response form
  const [participantName, setParticipantName] = useState("");
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"respond" | "results">("respond");

  // Helper to check if a date string is selected in our local state
  const isDateSelected = (isoDate: string) => selectedDates.includes(isoDate);

  // Toggle date selection
  const toggleDate = (isoDate: string) => {
    if (isDateSelected(isoDate)) {
      setSelectedDates(prev => prev.filter(d => d !== isoDate));
    } else {
      setSelectedDates(prev => [...prev, isoDate]);
    }
  };

  // Submit response
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantName.trim()) {
      toast({ title: "Name required", description: "Please enter your name.", variant: "destructive" });
      return;
    }
    
    addAvailability({
      participantName,
      availableDates: selectedDates
    }, {
      onSuccess: () => {
        toast({ title: "Response saved!", description: "Your availability has been recorded." });
        setParticipantName("");
        setSelectedDates([]);
        setActiveTab("results");
      }
    });
  };

  // Copy link
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({ title: "Link copied!", description: "Share this URL with your friends." });
  };

  // --- LOADING / ERROR STATES ---
  if (eventLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  if (eventError || !event) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
      <h1 className="text-2xl font-bold mb-2">Event Not Found</h1>
      <p className="text-muted-foreground">The event you are looking for doesn't exist or has been deleted.</p>
    </div>
  );

  // --- DERIVED DATA FOR RESULTS GRID ---
  const possibleDates = event.possibleDates as string[];
  
  // Create a map of date -> count of available people
  const availabilityMap = possibleDates.reduce((acc, date) => {
    acc[date] = (availabilities || []).filter(a => 
      (a.availableDates as string[]).includes(date)
    ).length;
    return acc;
  }, {} as Record<string, number>);

  // Determine max availability for opacity scaling
  const maxAvailability = Math.max(...Object.values(availabilityMap), 1);

  return (
    <div className="min-h-screen bg-background pb-20">
      
      {/* Header / Nav */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <h1 className="font-display font-bold text-lg sm:text-xl truncate text-foreground pr-4">
            {event.title}
          </h1>
          <Button variant="outline" size="sm" onClick={copyLink} className="shrink-0 gap-2">
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Event Meta */}
        <div className="mb-10 space-y-4">
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            {event.description || "No description provided."}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-muted/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("respond")}
            className={cn(
              "px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2",
              activeTab === "respond" 
                ? "bg-white text-primary shadow-sm ring-1 ring-black/5" 
                : "text-muted-foreground hover:text-foreground hover:bg-white/50"
            )}
          >
            <UserPlus className="w-4 h-4" />
            Respond
          </button>
          <button
            onClick={() => setActiveTab("results")}
            className={cn(
              "px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2",
              activeTab === "results" 
                ? "bg-white text-primary shadow-sm ring-1 ring-black/5" 
                : "text-muted-foreground hover:text-foreground hover:bg-white/50"
            )}
          >
            <Users className="w-4 h-4" />
            View Results ({availabilities?.length || 0})
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "respond" ? (
            <motion.div
              key="respond"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="max-w-2xl p-6 sm:p-8">
                <form onSubmit={handleSubmit} className="space-y-8">
                  <div>
                    <h2 className="text-xl font-bold mb-1">Your Availability</h2>
                    <p className="text-sm text-muted-foreground">Select the dates you are free.</p>
                  </div>

                  <Input 
                    label="Your Name"
                    placeholder="Enter your name"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                  />

                  <div className="space-y-3">
                    <label className="text-sm font-medium text-foreground/80">Select Dates</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {possibleDates.map((dateStr) => {
                        const date = parseISO(dateStr);
                        const isSelected = isDateSelected(dateStr);
                        return (
                          <button
                            key={dateStr}
                            type="button"
                            onClick={() => toggleDate(dateStr)}
                            className={cn(
                              "relative p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-1",
                              isSelected 
                                ? "border-primary bg-primary/5 text-primary" 
                                : "border-border bg-white text-muted-foreground hover:border-primary/30"
                            )}
                          >
                            <span className="text-xs uppercase font-bold tracking-wider opacity-70">
                              {format(date, "MMM")}
                            </span>
                            <span className="text-2xl font-display font-bold">
                              {format(date, "d")}
                            </span>
                            <span className="text-xs font-medium">
                              {format(date, "EEE")}
                            </span>
                            
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving..." : "Submit Availability"}
                  </Button>
                </form>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              {/* Heatmap Grid */}
              <Card className="p-6 sm:p-8 overflow-x-auto">
                <div className="min-w-[600px]">
                  <h3 className="text-lg font-bold mb-6">Group Availability</h3>
                  
                  <div className="grid grid-cols-[150px_1fr] gap-4">
                    {/* Header Row */}
                    <div className="font-medium text-muted-foreground text-sm self-end pb-2">Participants</div>
                    <div className="flex gap-2 pb-2">
                      {possibleDates.map(dateStr => (
                        <div key={dateStr} className="flex-1 min-w-[60px] text-center">
                          <div className="text-xs font-bold text-muted-foreground uppercase">{format(parseISO(dateStr), "MMM")}</div>
                          <div className="text-lg font-bold">{format(parseISO(dateStr), "d")}</div>
                          <div className="text-xs text-muted-foreground">{format(parseISO(dateStr), "EEE")}</div>
                        </div>
                      ))}
                    </div>

                    {/* Participants Rows */}
                    {availabilities?.map(person => (
                      <React.Fragment key={person.id}>
                        <div className="py-2 text-sm font-medium truncate pr-4 flex items-center">
                          {person.participantName}
                        </div>
                        <div className="flex gap-2 py-2">
                          {possibleDates.map(dateStr => {
                            const isAvailable = (person.availableDates as string[]).includes(dateStr);
                            return (
                              <div 
                                key={dateStr} 
                                className={cn(
                                  "flex-1 rounded-md h-8 flex items-center justify-center transition-colors",
                                  isAvailable ? "bg-secondary text-white" : "bg-muted"
                                )}
                              >
                                {isAvailable && <Check className="w-4 h-4" />}
                              </div>
                            );
                          })}
                        </div>
                      </React.Fragment>
                    ))}
                    
                    {/* Summary Row */}
                    <div className="pt-4 mt-2 border-t font-bold text-sm flex items-center">Total Available</div>
                    <div className="flex gap-2 pt-4 mt-2 border-t">
                      {possibleDates.map(dateStr => {
                        const count = availabilityMap[dateStr];
                        const isBest = count === (availabilities?.length || 0) && count > 0;
                        return (
                          <div key={dateStr} className="flex-1 text-center">
                            <div 
                              className={cn(
                                "inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold",
                                isBest ? "bg-primary text-white" : "bg-muted text-foreground"
                              )}
                            >
                              {count}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Best Dates Suggestion */}
              {availabilities && availabilities.length > 0 && (
                <div className="bg-primary/5 rounded-2xl p-6 border border-primary/10">
                  <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Best Dates
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {possibleDates
                      .filter(d => availabilityMap[d] === Math.max(...Object.values(availabilityMap)))
                      .map(d => (
                        <div key={d} className="bg-white px-4 py-2 rounded-lg border border-primary/20 shadow-sm text-sm font-medium">
                          {format(parseISO(d), "EEEE, MMMM do")} 
                          <span className="ml-2 text-muted-foreground">({availabilityMap[d]} people)</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
