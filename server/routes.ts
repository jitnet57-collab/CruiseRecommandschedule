import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all cruise lines
  app.get("/api/cruise-lines", async (_req, res) => {
    try {
      const cruiseLines = await storage.getCruiseLines();
      res.json(cruiseLines);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cruise lines" });
    }
  });

  // Get all destinations
  app.get("/api/destinations", async (_req, res) => {
    try {
      const destinations = await storage.getDestinations();
      res.json(destinations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch destinations" });
    }
  });

  // Search cruises with filters
  app.get("/api/cruises", async (req, res) => {
    try {
      const filters = {
        destination: req.query.destination as string,
        departurePort: req.query.departurePort as string,
        duration: req.query.duration ? parseInt(req.query.duration as string) : undefined,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
        cruiseLineId: req.query.cruiseLineId as string,
        departureDate: req.query.departureDate as string,
        passengers: req.query.passengers ? parseInt(req.query.passengers as string) : undefined,
      };

      // Remove undefined values
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof typeof filters] === undefined) {
          delete filters[key as keyof typeof filters];
        }
      });

      const cruises = await storage.getCruises(Object.keys(filters).length > 0 ? filters : undefined);
      res.json(cruises);
    } catch (error) {
      res.status(500).json({ message: "Failed to search cruises" });
    }
  });

  // Get popular cruises
  app.get("/api/cruises/popular", async (_req, res) => {
    try {
      const cruises = await storage.getPopularCruises();
      res.json(cruises);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch popular cruises" });
    }
  });

  // Get single cruise details
  app.get("/api/cruises/:id", async (req, res) => {
    try {
      const cruise = await storage.getCruise(req.params.id);
      if (!cruise) {
        return res.status(404).json({ message: "Cruise not found" });
      }
      res.json(cruise);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cruise details" });
    }
  });

  // Create booking
  app.post("/api/bookings", async (req, res) => {
    try {
      const bookingData = insertBookingSchema.parse(req.body);
      const booking = await storage.createBooking(bookingData);
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid booking data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  // Newsletter subscription
  app.post("/api/newsletter", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email || !email.includes('@')) {
        return res.status(400).json({ message: "Valid email address required" });
      }
      // In a real app, this would save to database and send confirmation email
      res.json({ message: "Successfully subscribed to newsletter" });
    } catch (error) {
      res.status(500).json({ message: "Failed to subscribe to newsletter" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
