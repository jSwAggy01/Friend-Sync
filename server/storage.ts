import { events, availabilities, type Event, type InsertEvent, type Availability, type InsertAvailability } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  createEvent(event: InsertEvent): Promise<Event>;
  getEvent(id: string): Promise<Event | undefined>;
  updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event>;
  deleteEvent(id: string): Promise<void>;
  addAvailability(availability: InsertAvailability): Promise<Availability>;
  getAvailabilities(eventId: string): Promise<Availability[]>;
  removeAvailability(id: number): Promise<void>;
  getAllEvents(): Promise<Event[]>;
}

export class DatabaseStorage implements IStorage {
  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent as any).returning();
    return event;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async updateEvent(id: string, updates: Partial<InsertEvent>): Promise<Event> {
    const [event] = await db.update(events).set(updates as any).where(eq(events.id, id)).returning();
    if (!event) throw new Error("Event not found");
    return event;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(availabilities).where(eq(availabilities.eventId, id));
    await db.delete(events).where(eq(events.id, id));
  }

  async addAvailability(insertAvailability: InsertAvailability): Promise<Availability> {
    const [availability] = await db.insert(availabilities).values(insertAvailability as any).returning();
    return availability;
  }

  async getAvailabilities(eventId: string): Promise<Availability[]> {
    return await db.select().from(availabilities).where(eq(availabilities.eventId, eventId));
  }

  async removeAvailability(id: number): Promise<void> {
    await db.delete(availabilities).where(eq(availabilities.id, id));
  }

  async getAllEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }
}

export const storage = new DatabaseStorage();
