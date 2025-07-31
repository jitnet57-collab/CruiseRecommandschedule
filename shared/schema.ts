import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";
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
  // 선실별 가격 정보
  interiorPrice: decimal("interior_price", { precision: 10, scale: 2 }),
  oceanViewPrice: decimal("ocean_view_price", { precision: 10, scale: 2 }),
  balconyPrice: decimal("balcony_price", { precision: 10, scale: 2 }),
  suitePrice: decimal("suite_price", { precision: 10, scale: 2 }),
  // 플랫폼 정보
  platform: text("platform").notNull().default("크루즈마켓"),
  bookingUrl: text("booking_url"),
});

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for authentication (예약자 시스템)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  role: varchar("role").default("user"), // user, admin
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 관리자 전용 테이블 (회원관리 시스템)
export const admins = pgTable("admins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").unique().notNull(),
  password: varchar("password").notNull(), // 해시된 비밀번호
  name: varchar("name").notNull(),
  email: varchar("email").unique(),
  role: varchar("role").notNull().default("admin"), // admin, super_admin
  lastLogin: timestamp("last_login"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 관리자 세션 테이블
export const adminSessions = pgTable("admin_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").references(() => admins.id).notNull(),
  token: varchar("token").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cruiseId: varchar("cruise_id").references(() => cruises.id).notNull(),
  userId: varchar("user_id").references(() => users.id),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  passengers: integer("passengers").notNull(),
  specialRequests: text("special_requests"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  paymentIntentId: varchar("payment_intent_id"),
  paymentStatus: varchar("payment_status").default("pending"), // pending, paid, failed
  status: text("status").notNull().default("pending"), // pending, confirmed, cancelled
  // 새로운 상세 정보 필드들
  bookingDate: timestamp("booking_date").defaultNow(),
  bookingTime: varchar("booking_time"),
  cruiseName: varchar("cruise_name"),
  cabinType: varchar("cabin_type"),
  duration: integer("duration_days"),
  departureDate: timestamp("departure_date"),
  returnDate: timestamp("return_date"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, { fields: [bookings.userId], references: [users.id] }),
  cruise: one(cruises, { fields: [bookings.cruiseId], references: [cruises.id] }),
}));

export const cruisesRelations = relations(cruises, ({ one, many }) => ({
  cruiseLine: one(cruiseLines, { fields: [cruises.cruiseLineId], references: [cruiseLines.id] }),
  destination: one(destinations, { fields: [cruises.destinationId], references: [destinations.id] }),
  bookings: many(bookings),
}));

export const cruiseLinesRelations = relations(cruiseLines, ({ many }) => ({
  cruises: many(cruises),
}));

export const destinationsRelations = relations(destinations, ({ many }) => ({
  cruises: many(cruises),
}));

export const insertCruiseLineSchema = createInsertSchema(cruiseLines);
export const insertDestinationSchema = createInsertSchema(destinations);
export const insertCruiseSchema = createInsertSchema(cruises);
export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
}).extend({
  bookingDate: z.string().optional(),
  bookingTime: z.string().optional(),
  cruiseName: z.string().optional(),
  cabinType: z.string().optional(),
  duration: z.number().optional(),
  departureDate: z.string().optional(),
  returnDate: z.string().optional(),
});

export type InsertCruiseLine = z.infer<typeof insertCruiseLineSchema>;
export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type InsertCruise = z.infer<typeof insertCruiseSchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type CruiseLine = typeof cruiseLines.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
export type Cruise = typeof cruises.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;

export type InsertAdmin = typeof admins.$inferInsert;
export type Admin = typeof admins.$inferSelect;

export type InsertAdminSession = typeof adminSessions.$inferInsert;
export type AdminSession = typeof adminSessions.$inferSelect;

// Booking with cruise details (for displaying booking history)
export interface BookingWithCruise extends Booking {
  cruise?: CruiseWithDetails;
}

// Enhanced types for frontend
export type CruiseWithDetails = Cruise & {
  cruiseLine: CruiseLine;
  destination: Destination;
};

export type SearchFilters = {
  destination?: string;
  departurePort?: string;
  duration?: number;
  minPrice?: number;
  maxPrice?: number;
  cruiseLineId?: string;
  departureDate?: string;
  passengers?: number;
};
