import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Create Event
  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Get Event
  app.get(api.events.get.path, async (req, res) => {
    const id = req.params.id;
    const event = await storage.getEvent(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  });

  // Update Event
  app.patch(api.events.update.path, async (req, res) => {
    try {
      const id = req.params.id;
      const input = api.events.update.input.parse(req.body);
      const event = await storage.updateEvent(id, input);
      res.json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: "Event not found" });
    }
  });

  // Delete Event
  app.delete(api.events.delete.path, async (req, res) => {
    const id = req.params.id;
    await storage.deleteEvent(id);
    res.status(204).end();
  });

  // Add Availability
  app.post(api.events.addAvailability.path, async (req, res) => {
    try {
      const eventId = req.params.id;
      // We need to inject the eventId into the body or validate it
      const input = api.events.addAvailability.input.parse(req.body);
      
      const availability = await storage.addAvailability({
        ...input,
        eventId,
      });
      res.status(201).json(availability);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Remove Availability
  app.delete(api.events.removeAvailability.path, async (req, res) => {
    const availabilityId = Number(req.params.availabilityId);
    await storage.removeAvailability(availabilityId);
    res.status(204).end();
  });

  // List Availabilities
  app.get(api.events.listAvailabilities.path, async (req, res) => {
    const eventId = req.params.id;
    const availabilities = await storage.getAvailabilities(eventId);
    res.json(availabilities);
  });

  // Update Event
  app.patch(api.events.update.path, async (req, res) => {
    try {
      const id = req.params.id;
      const input = api.events.update.input.parse(req.body);
      const event = await storage.updateEvent(id, input);
      res.json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: 'Event not found' });
    }
  });

  // Delete Event
  app.delete(api.events.delete.path, async (req, res) => {
    const id = req.params.id;
    await storage.deleteEvent(id);
    res.status(204).end();
  });

  // Remove Availability
  app.delete(api.events.removeAvailability.path, async (req, res) => {
    const availabilityId = parseInt(req.params.availabilityId);
    if (isNaN(availabilityId)) {
      return res.status(400).json({ message: 'Invalid availability ID' });
    }
    await storage.removeAvailability(availabilityId);
    res.status(204).end();
  });

  // Seed Data
  const existingEvents = await storage.getAllEvents();
  if (existingEvents.length === 0) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const createdEvent = await storage.createEvent({
      title: "Game Night",
      description: "Let's play some board games! Please mark your availability.",
      possibleDates: [today.toISOString(), tomorrow.toISOString()],
    });
    
    await storage.addAvailability({
      eventId: createdEvent.id,
      participantName: "Alice",
      availableDates: [today.toISOString()],
    });
    
    console.log("Seeded database with initial event");
  }

  return httpServer;
}
