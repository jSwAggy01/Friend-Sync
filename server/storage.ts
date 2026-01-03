import { events, availabilities, type Event, type InsertEvent, type Availability, type InsertAvailability } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  createEvent(event: InsertEvent): Promise<Event>;
  getEvent(id: string): Promise<Event | undefined>;
  addAvailability(availability: InsertAvailability): Promise<Availability>;
  getAvailabilities(eventId: string): Promise<Availability[]>;
  getAllEvents(): Promise<Event[]>;
}

export class DatabaseStorage implements IStorage {
  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async addAvailability(insertAvailability: InsertAvailability): Promise<Availability> {
    const [availability] = await db.insert(availabilities).values(insertAvailability).returning();
    return availability;
  }

  async getAvailabilities(eventId: string): Promise<Availability[]> {
    return await db.select().from(availabilities).where(eq(availabilities.eventId, eventId));
  }

  async getAllEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }
}

export const storage = new DatabaseStorage();
