import React, { useState, useMemo, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useEvent, useEventAvailabilities, useAddAvailability, useRemoveAvailability, useUpdateEvent, useDeleteEvent } from "@/hooks/use-events";
import { Button, Input, Card, cn } from "@/components/ui-elements";
import { format, parseISO } from "date-fns";
import { UserPlus, Users, Share2, Check, Loader2, Sparkles, Trash2, Edit2, X, Save, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function EventDetails() {
  const [, params] = useRoute("/event/:id");
  const eventId = params?.id || "";
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Check for admin privilege via URL param
  const isAdmin = new URLSearchParams(window.location.search).get("admin") === "true";

  const { data: event, isLoading: eventLoading, error: eventError } = useEvent(eventId);

  // Update page title and meta tags for sharing previews
  useEffect(() => {
    if (event) {
      document.title = `${event.title} | Friend Sync`;
      
      // Update meta description
      const description = event.description || "Find the perfect time to meet without the chaos.";
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) metaDescription.setAttribute("content", description);
      
      // Update Open Graph tags
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", `${event.title} | Friend Sync`);
      
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) ogDescription.setAttribute("content", description);
      
      // Update Twitter tags
      const twitterTitle = document.querySelector('meta[property="twitter:title"]');
      if (twitterTitle) twitterTitle.setAttribute("content", `${event.title} | Friend Sync`);
      
      const twitterDescription = document.querySelector('meta[property="twitter:description"]');
      if (twitterDescription) twitterDescription.setAttribute("content", description);
    }
    
    return () => {
      const defaultTitle = "Friend Sync | Simple Event Scheduling";
      const defaultDesc = "Find the perfect time to meet without the chaos. Create an event, select dates, and share with friends. No sign-up required.";
      
      document.title = defaultTitle;
      
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) metaDescription.setAttribute("content", defaultDesc);
      
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", defaultTitle);
      
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) ogDescription.setAttribute("content", defaultDesc);
      
      const twitterTitle = document.querySelector('meta[property="twitter:title"]');
      if (twitterTitle) twitterTitle.setAttribute("content", defaultTitle);
      
      const twitterDescription = document.querySelector('meta[property="twitter:description"]');
      if (twitterDescription) twitterDescription.setAttribute("content", defaultDesc);
    };
  }, [event]);

  const { data: availabilities, isLoading: availLoading } = useEventAvailabilities(eventId);
  const { mutate: addAvailability, isPending: isSubmitting } = useAddAvailability(eventId);
  const { mutate: removeAvailability } = useRemoveAvailability(eventId);
  const { mutate: updateEvent } = useUpdateEvent(eventId);
  const { mutate: deleteEvent } = useDeleteEvent();

  // State for the response form
  const [participantName, setParticipantName] = useState("");
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"respond" | "results">("respond");

  // Edit states
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const handleEditEvent = () => {
    if (event) {
      setEditTitle(event.title);
      setEditDescription(event.description || "");
      setIsEditingEvent(true);
    }
  };

  const handleSaveEvent = () => {
    updateEvent({ title: editTitle, description: editDescription }, {
      onSuccess: () => {
        setIsEditingEvent(false);
        toast({ title: "Event updated" });
      }
    });
  };

  const handleDeleteEvent = () => {
    deleteEvent(eventId, {
      onSuccess: () => {
        toast({ title: "Event deleted" });
        setLocation("/");
      }
    });
  };

  const handleRemoveParticipant = (id: number, name: string) => {
    if (confirm(`Remove ${name}'s availability?`)) {
      removeAvailability(id, {
        onSuccess: () => {
          toast({ title: "Participant removed" });
        }
      });
    }
  };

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
    const url = new URL(window.location.href);
    url.searchParams.delete("admin");
    navigator.clipboard.writeText(url.toString());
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

  return (
    <div className="min-h-screen bg-background pb-20">
      
      {/* Header / Nav */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 truncate">
            {isEditingEvent ? (
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="max-w-xs h-9"
              />
            ) : (
              <h1 className="font-display font-bold text-lg sm:text-xl truncate text-foreground pr-4">
                {event.title}
              </h1>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isEditingEvent ? (
              <>
                <Button variant="ghost" size="icon" onClick={() => setIsEditingEvent(false)}>
                  <X className="w-4 h-4" />
                </Button>
                <Button variant="primary" size="sm" onClick={handleSaveEvent} className="gap-2">
                  <Save className="w-4 h-4" />
                  Save
                </Button>
              </>
            ) : (
              <>
                {isAdmin && (
                  <>
                    <Button variant="ghost" size="icon" onClick={handleEditEvent} title="Edit event">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setShowDeleteDialog(true)} className="text-destructive" title="Delete event">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </>
                )}
                <Button variant="outline" size="sm" onClick={copyLink} className="shrink-0 gap-2">
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Event Meta */}
        <div className="mb-10 space-y-4">
          {isEditingEvent ? (
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-card border-2 border-border/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none min-h-[100px] text-foreground"
              placeholder="Add description..."
            />
          ) : (
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
              {event.description || "No description provided."}
            </p>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-muted/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab("respond")}
            className={cn(
              "px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-2",
              activeTab === "respond" 
                ? "bg-card text-primary shadow-sm ring-1 ring-black/5" 
                : "text-muted-foreground hover:text-foreground hover:bg-card/50"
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
                ? "bg-card text-primary shadow-sm ring-1 ring-black/5" 
                : "text-muted-foreground hover:text-foreground hover:bg-card/50"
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
                                : "border-border bg-card text-muted-foreground hover:border-primary/30"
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
                        <div className="py-2 text-sm font-medium truncate pr-4 flex items-center justify-between group">
                          <span className="truncate">{person.participantName}</span>
                          {isAdmin && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive transition-opacity"
                              onClick={() => handleRemoveParticipant(person.id, person.participantName)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          )}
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
                        <div key={d} className="bg-card px-4 py-2 rounded-lg border border-primary/20 shadow-sm text-sm font-medium">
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
      <ThemeToggle />

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Delete Event
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this event? This cannot be undone and all participant availability data will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEvent} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
