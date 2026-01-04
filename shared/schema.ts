import { pgTable, text, serial, uuid, jsonb, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// === TABLE DEFINITIONS ===
export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  // JSON array of ISO date strings representing possible dates for the event
  possibleDates: jsonb("possible_dates").$type<string[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const availabilities = pgTable("availabilities", {
  id: serial("id").primaryKey(),
  eventId: uuid("event_id").notNull().references(() => events.id),
  participantName: text("participant_name").notNull(),
  // JSON array of ISO date strings representing dates the participant is available
  availableDates: jsonb("available_dates").$type<string[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const eventsRelations = relations(events, ({ many }) => ({
  availabilities: many(availabilities),
}));

export const availabilitiesRelations = relations(availabilities, ({ one }) => ({
  event: one(events, {
    fields: [availabilities.eventId],
    references: [events.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertEventSchema = createInsertSchema(events).omit({ 
  id: true, 
  createdAt: true 
});

export const updateEventSchema = insertEventSchema.partial();

export const insertAvailabilitySchema = createInsertSchema(availabilities).omit({ 
  id: true, 
  createdAt: true 
});

// === EXPLICIT API CONTRACT TYPES ===
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type Availability = typeof availabilities.$inferSelect;
export type InsertAvailability = z.infer<typeof insertAvailabilitySchema>;

export type CreateEventRequest = InsertEvent;
export type UpdateEventRequest = Partial<InsertEvent>;
export type CreateAvailabilityRequest = InsertAvailability;

export type EventResponse = Event;
export type AvailabilityResponse = Availability;
