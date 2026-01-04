import React, { useState } from "react";
import { useLocation } from "wouter";
import { useCreateEvent } from "@/hooks/use-events";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";
import { Button, Input, Card } from "@/components/ui-elements";
import { Calendar as CalendarIcon, ArrowRight, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import "react-day-picker/dist/style.css";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  const [, setLocation] = useLocation();
  const { mutate, isPending } = useCreateEvent();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please give your event a title");
      return;
    }

    if (selectedDates.length === 0) {
      setError("Please select at least one possible date");
      return;
    }

    const possibleDates = selectedDates.map(date => date.toISOString());

    mutate(
      { title, description, possibleDates },
      {
        onSuccess: (data) => {
          setLocation(`/event/${data.id}`);
        },
        onError: (err) => {
          setError(err.message);
        }
      }
    );
  };

  return (
    <>
      <div className="min-h-screen w-full bg-gradient-to-br from-background to-primary/5 p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Hero Header */}
          <div className="text-center space-y-4 pt-12 pb-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card shadow-sm border border-border text-sm font-medium text-primary mb-4"
            >
              <Sparkles className="w-4 h-4" />
              <span>Simple, beautiful scheduling</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-foreground"
            >
              Find the perfect time <br className="hidden sm:block"/>
              <span className="text-primary bg-clip-text">without the chaos.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
            >
              Create an event, select possible dates, and share the link. 
              No sign-up required.
            </motion.p>
          </div>

          {/* Creation Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-1 sm:p-2 bg-card/80 backdrop-blur-xl border-primary/10">
              <div className="grid lg:grid-cols-2 gap-8 p-6 sm:p-8">
                
                {/* Left Column: Details */}
                <div className="space-y-8">
                  <div>
                    <h3 className="text-xl font-bold mb-1">Event Details</h3>
                    <p className="text-muted-foreground text-sm">What are you planning?</p>
                  </div>

                  <div className="space-y-4">
                    <Input 
                      label="Event Title" 
                      placeholder="e.g. Dinner Party, Team Sync..."
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      autoFocus
                    />
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground/80">Description (Optional)</label>
                      <textarea 
                        className="w-full px-4 py-3 rounded-xl bg-background border-2 border-border/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none min-h-[100px] text-foreground"
                        placeholder="Add any details like location or agenda..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="pt-4 hidden lg:block">
                    <p className="text-sm text-muted-foreground mb-4">
                      Selected Dates: <span className="font-semibold text-foreground">{selectedDates.length}</span>
                    </p>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={isPending}
                      className="w-full h-14 text-lg shadow-xl shadow-primary/20"
                    >
                      {isPending ? "Creating Event..." : "Create & Share"}
                      {!isPending && <ArrowRight className="w-5 h-5 ml-2" />}
                    </Button>
                    {error && <p className="mt-3 text-destructive text-sm font-medium text-center">{error}</p>}
                  </div>
                </div>

                {/* Right Column: Calendar */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="text-xl font-bold">Possible Dates</h3>
                      <p className="text-muted-foreground text-sm">Tap dates to toggle selection</p>
                    </div>
                    <div className="p-2 bg-primary/10 text-primary rounded-lg">
                      <CalendarIcon className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-card rounded-xl border border-border p-4 shadow-sm flex justify-center">
                    <DayPicker
                      mode="multiple"
                      selected={selectedDates}
                      onSelect={(days) => setSelectedDates(days || [])}
                      className="rdp-custom"
                    />
                  </div>

                  <div className="lg:hidden pt-4">
                    <p className="text-sm text-muted-foreground mb-4 text-center">
                      Selected: {selectedDates.length} dates
                    </p>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={isPending}
                      className="w-full h-14 text-lg shadow-xl shadow-primary/20"
                    >
                      {isPending ? "Creating..." : "Create Event"}
                    </Button>
                    {error && <p className="mt-3 text-destructive text-sm font-medium text-center">{error}</p>}
                  </div>
                </div>

              </div>
            </Card>
          </motion.div>
        </div>
      </div>
      <ThemeToggle />
    </>
  );
}
