import { db } from "./db";
import { cruiseLines, destinations, cruises, bookings, users, bookingFeedback } from "@shared/schema";
import { eq, like, or, and, gte, lte, sql } from "drizzle-orm";
import type { 
  CruiseLine, 
  InsertCruiseLine, 
  Destination, 
  InsertDestination, 
  Cruise, 
  InsertCruise, 
  CruiseWithDetails,
  Booking,
  InsertBooking,
  BookingWithDetails,
  User,
  InsertUser,
  BookingFeedback,
  InsertBookingFeedback,
  SearchFilters
} from "@shared/schema";

export interface IStorage {
  // Cruise Lines
  getCruiseLines(): Promise<CruiseLine[]>;
  getCruiseLine(id: string): Promise<CruiseLine | undefined>;
  createCruiseLine(cruiseLine: InsertCruiseLine): Promise<CruiseLine>;

  // Destinations
  getDestinations(): Promise<Destination[]>;
  getDestination(id: string): Promise<Destination | undefined>;
  createDestination(destination: InsertDestination): Promise<Destination>;

  // Cruises
  getCruises(filters?: SearchFilters): Promise<CruiseWithDetails[]>;
  getCruise(id: string): Promise<CruiseWithDetails | undefined>;
  createCruise(cruise: InsertCruise): Promise<Cruise>;
  getPopularCruises(): Promise<CruiseWithDetails[]>;
  searchCruisesByDeparture(departurePort: string): Promise<CruiseWithDetails[]>;

  // Bookings
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getAllBookings(): Promise<BookingWithDetails[]>;
  updateBookingPaymentStatus(id: string, paymentStatus: string, paymentIntentId?: string): Promise<void>;

  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Feedback
  createBookingFeedback(feedback: InsertBookingFeedback): Promise<BookingFeedback>;
  getFeedbackByBooking(bookingId: string): Promise<BookingFeedback[]>;
}

export class DatabaseStorage implements IStorage {
  async getCruiseLines(): Promise<CruiseLine[]> {
    const result = await db.select().from(cruiseLines);
    return result;
  }

  async getCruiseLine(id: string): Promise<CruiseLine | undefined> {
    const [cruiseLine] = await db.select().from(cruiseLines).where(eq(cruiseLines.id, id));
    return cruiseLine || undefined;
  }

  async createCruiseLine(insertCruiseLine: InsertCruiseLine): Promise<CruiseLine> {
    const [cruiseLine] = await db
      .insert(cruiseLines)
      .values(insertCruiseLine)
      .returning();
    return cruiseLine;
  }

  async getDestinations(): Promise<Destination[]> {
    const result = await db.select().from(destinations);
    return result;
  }

  async getDestination(id: string): Promise<Destination | undefined> {
    const [destination] = await db.select().from(destinations).where(eq(destinations.id, id));
    return destination || undefined;
  }

  async createDestination(insertDestination: InsertDestination): Promise<Destination> {
    const [destination] = await db
      .insert(destinations)
      .values(insertDestination)
      .returning();
    return destination;
  }

  async getCruises(filters?: SearchFilters): Promise<CruiseWithDetails[]> {
    let query = db
      .select()
      .from(cruises)
      .leftJoin(cruiseLines, eq(cruises.cruiseLineId, cruiseLines.id))
      .leftJoin(destinations, eq(cruises.destinationId, destinations.id));

    const whereConditions = [];

    if (filters?.priceRange?.length) {
      const priceConditions = filters.priceRange.map(range => {
        const [min, max] = range.split('-').map(Number);
        return and(
          gte(cruises.price, min.toString()),
          lte(cruises.price, max.toString())
        );
      });
      whereConditions.push(or(...priceConditions));
    }

    if (filters?.duration?.length) {
      const durationConditions = filters.duration.map(range => {
        const [min, max] = range.split('-').map(Number);
        return and(
          gte(cruises.duration, min),
          lte(cruises.duration, max)
        );
      });
      whereConditions.push(or(...durationConditions));
    }

    if (filters?.cruiseLines?.length) {
      whereConditions.push(or(...filters.cruiseLines.map(id => eq(cruises.cruiseLineId, id))));
    }

    if (whereConditions.length > 0) {
      query = query.where(and(...whereConditions));
    }

    const result = await query;

    return result.map(row => ({
      ...row.cruises,
      cruiseLine: row.cruise_lines!,
      destination: row.destinations!,
    }));
  }

  async searchCruisesByDeparture(departurePort: string): Promise<CruiseWithDetails[]> {
    const result = await db
      .select()
      .from(cruises)
      .leftJoin(cruiseLines, eq(cruises.cruiseLineId, cruiseLines.id))
      .leftJoin(destinations, eq(cruises.destinationId, destinations.id))
      .where(
        or(
          like(cruises.departurePort, `%${departurePort}%`),
          like(cruises.route, `%${departurePort}%`)
        )
      );

    return result.map(row => ({
      ...row.cruises,
      cruiseLine: row.cruise_lines!,
      destination: row.destinations!,
    }));
  }

  async getCruise(id: string): Promise<CruiseWithDetails | undefined> {
    const [result] = await db
      .select()
      .from(cruises)
      .leftJoin(cruiseLines, eq(cruises.cruiseLineId, cruiseLines.id))
      .leftJoin(destinations, eq(cruises.destinationId, destinations.id))
      .where(eq(cruises.id, id));

    if (!result) return undefined;

    return {
      ...result.cruises,
      cruiseLine: result.cruise_lines!,
      destination: result.destinations!,
    };
  }

  async createCruise(insertCruise: InsertCruise): Promise<Cruise> {
    const [cruise] = await db
      .insert(cruises)
      .values(insertCruise)
      .returning();
    return cruise;
  }

  async getPopularCruises(): Promise<CruiseWithDetails[]> {
    const result = await db
      .select()
      .from(cruises)
      .leftJoin(cruiseLines, eq(cruises.cruiseLineId, cruiseLines.id))
      .leftJoin(destinations, eq(cruises.destinationId, destinations.id))
      .where(eq(cruises.isPopular, true))
      .limit(6);

    return result.map(row => ({
      ...row.cruises,
      cruiseLine: row.cruise_lines!,
      destination: row.destinations!,
    }));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db
      .insert(bookings)
      .values(insertBooking)
      .returning();
    return booking;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking || undefined;
  }

  async getAllBookings(): Promise<BookingWithDetails[]> {
    const result = await db
      .select()
      .from(bookings)
      .leftJoin(cruises, eq(bookings.cruiseId, cruises.id))
      .leftJoin(cruiseLines, eq(cruises.cruiseLineId, cruiseLines.id))
      .leftJoin(destinations, eq(cruises.destinationId, destinations.id))
      .orderBy(sql`${bookings.createdAt} DESC`);

    return result.map(row => ({
      ...row.bookings,
      cruise: {
        ...row.cruises!,
        cruiseLine: row.cruise_lines!,
        destination: row.destinations!,
      },
    }));
  }

  async updateBookingPaymentStatus(id: string, paymentStatus: string, paymentIntentId?: string): Promise<void> {
    await db
      .update(bookings)
      .set({ 
        paymentStatus,
        ...(paymentIntentId && { stripePaymentIntentId: paymentIntentId })
      })
      .where(eq(bookings.id, id));
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createBookingFeedback(insertFeedback: InsertBookingFeedback): Promise<BookingFeedback> {
    const [feedback] = await db
      .insert(bookingFeedback)
      .values(insertFeedback)
      .returning();
    return feedback;
  }

  async getFeedbackByBooking(bookingId: string): Promise<BookingFeedback[]> {
    const result = await db
      .select()
      .from(bookingFeedback)
      .where(eq(bookingFeedback.bookingId, bookingId))
      .orderBy(sql`${bookingFeedback.createdAt} DESC`);
    return result;
  }
}

export const storage = new DatabaseStorage();