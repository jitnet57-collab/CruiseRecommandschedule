import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const cruiseLines = pgTable("cruise_lines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  logo: text("logo"),
  description: text("description"),
});

export const destinations = pgTable("destinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  region: text("region").notNull(),
  description: text("description"),
  image: text("image"),
  cruiseCount: integer("cruise_count").default(0),
  startPrice: decimal("start_price", { precision: 10, scale: 2 }),
});

export const cruises = pgTable("cruises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  cruiseLineId: varchar("cruise_line_id").references(() => cruiseLines.id).notNull(),
  destinationId: varchar("destination_id").references(() => destinations.id).notNull(),
  route: text("route").notNull(),
  duration: integer("duration").notNull(), // days
  capacity: integer("capacity").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  discount: integer("discount").default(0), // percentage
  rating: decimal("rating", { precision: 2, scale: 1 }).default(sql`0`),
  reviewCount: integer("review_count").default(0),
  cabinType: text("cabin_type").notNull(),
  image: text("image"),
  amenities: jsonb("amenities").$type<string[]>().default(sql`'[]'::jsonb`),
  departureDate: timestamp("departure_date").notNull(),
  departurePort: text("departure_port").notNull(),
  inclusions: jsonb("inclusions").$type<string[]>().default(sql`'[]'::jsonb`),
  isPopular: boolean("is_popular").default(false),
  availableSpots: integer("available_spots").notNull(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cruiseId: varchar("cruise_id").references(() => cruises.id).notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  passengers: integer("passengers").notNull(),
  specialRequests: text("special_requests"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, cancelled
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paymentStatus: text("payment_status").default("pending"), // pending, paid, failed
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("customer"), // customer, admin
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const bookingFeedback = pgTable("booking_feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").references(() => bookings.id).notNull(),
  adminUserId: integer("admin_user_id").references(() => users.id),
  feedbackText: text("feedback_text").notNull(),
  rating: integer("rating"), // 1-5
  isPublic: boolean("is_public").default(false),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Relations
export const cruiseRelations = relations(cruises, ({ one, many }) => ({
  cruiseLine: one(cruiseLines, {
    fields: [cruises.cruiseLineId],
    references: [cruiseLines.id],
  }),
  destination: one(destinations, {
    fields: [cruises.destinationId],
    references: [destinations.id],
  }),
  bookings: many(bookings),
}));

export const bookingRelations = relations(bookings, ({ one, many }) => ({
  cruise: one(cruises, {
    fields: [bookings.cruiseId],
    references: [cruises.id],
  }),
  feedback: many(bookingFeedback),
}));

export const bookingFeedbackRelations = relations(bookingFeedback, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingFeedback.bookingId],
    references: [bookings.id],
  }),
  admin: one(users, {
    fields: [bookingFeedback.adminUserId],
    references: [users.id],
  }),
}));

export const insertCruiseLineSchema = createInsertSchema(cruiseLines);
export const insertDestinationSchema = createInsertSchema(destinations);
export const insertCruiseSchema = createInsertSchema(cruises);
export const insertBookingSchema = createInsertSchema(bookings);
export const insertUserSchema = createInsertSchema(users);
export const insertBookingFeedbackSchema = createInsertSchema(bookingFeedback);

export type InsertCruiseLine = z.infer<typeof insertCruiseLineSchema>;
export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type InsertCruise = z.infer<typeof insertCruiseSchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertBookingFeedback = z.infer<typeof insertBookingFeedbackSchema>;

export type CruiseLine = typeof cruiseLines.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
export type Cruise = typeof cruises.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type User = typeof users.$inferSelect;
export type BookingFeedback = typeof bookingFeedback.$inferSelect;

// Enhanced types for frontend
export type CruiseWithDetails = Cruise & {
  cruiseLine: CruiseLine;
  destination: Destination;
};

export type BookingWithDetails = Booking & {
  cruise: CruiseWithDetails;
  feedback?: BookingFeedback[];
};

export interface SearchFormData {
  departurePort: string;
  destination: string;
  departureDate: string;
  passengers: number;
}

export interface SearchFilters {
  priceRange: string[];
  duration: string[];
  cruiseLines: string[];
}
