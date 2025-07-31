import { admins, adminSessions, type Admin, type InsertAdmin, type AdminSession, type InsertAdminSession } from "@shared/schema";
import { db } from "./db";
import { eq, and, gt } from "drizzle-orm";
import * as crypto from "crypto";

export interface IAdminStorage {
  // Admin operations
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  getAdminById(id: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;
  updateAdminLastLogin(id: string): Promise<void>;
  
  // Session operations
  createSession(adminId: string): Promise<AdminSession>;
  getSessionByToken(token: string): Promise<AdminSession | undefined>;
  deleteSession(token: string): Promise<void>;
  cleanExpiredSessions(): Promise<void>;
}

export class AdminStorage implements IAdminStorage {
  // Admin operations
  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.username, username));
    return admin;
  }

  async getAdminById(id: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin;
  }

  async createAdmin(adminData: InsertAdmin): Promise<Admin> {
    const [admin] = await db
      .insert(admins)
      .values(adminData)
      .returning();
    return admin;
  }

  async updateAdminLastLogin(id: string): Promise<void> {
    await db
      .update(admins)
      .set({ lastLogin: new Date() })
      .where(eq(admins.id, id));
  }

  // Session operations
  async createSession(adminId: string): Promise<AdminSession> {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24시간

    const [session] = await db
      .insert(adminSessions)
      .values({
        adminId,
        token,
        expiresAt,
      })
      .returning();
    
    return session;
  }

  async getSessionByToken(token: string): Promise<AdminSession | undefined> {
    const [session] = await db
      .select()
      .from(adminSessions)
      .where(
        and(
          eq(adminSessions.token, token),
          gt(adminSessions.expiresAt, new Date())
        )
      );
    return session;
  }

  async deleteSession(token: string): Promise<void> {
    await db
      .delete(adminSessions)
      .where(eq(adminSessions.token, token));
  }

  async cleanExpiredSessions(): Promise<void> {
    const now = new Date();
    await db
      .delete(adminSessions)
      .where(gt(now, adminSessions.expiresAt));
  }
}

export const adminStorage = new AdminStorage();