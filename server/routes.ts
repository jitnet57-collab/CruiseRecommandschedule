import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { adminStorage } from "./adminStorage";
import * as crypto from "crypto";
import { insertBookingSchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { setupSocialAuth } from "./socialAuth";
import { z } from "zod";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // 소셜 로그인 설정
  await setupSocialAuth(app);

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // 세션 기반 로그인 사용자 확인 (우선순위 1)
      if (req.session && req.session.user) {
        return res.json(req.session.user);
      }
      
      // 소셜 로그인 사용자 확인
      if (req.user && req.user.id) {
        // 소셜 로그인으로 인증된 사용자
        const user = await storage.getUser(req.user.id);
        if (user) {
          return res.json(user);
        }
      }
      
      // Replit 인증 사용자 확인
      if (req.user && req.user.claims && req.user.claims.sub) {
        const userId = req.user.claims.sub;
        const user = await storage.getUser(userId);
        if (user) {
          return res.json(user);
        }
      }
      
      // 인증되지 않은 사용자
      res.status(401).json({ message: "Unauthorized" });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get user bookings
  app.get('/api/auth/bookings', async (req: any, res) => {
    try {
      let userId = null;
      
      // 소셜 로그인 사용자 확인
      if (req.user && req.user.id) {
        userId = req.user.id;
      }
      // Replit 인증 사용자 확인
      else if (req.user && req.user.claims && req.user.claims.sub) {
        userId = req.user.claims.sub;
      }
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  // 일반 로그인 API
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "이메일과 비밀번호를 입력해주세요." });
      }

      // 간단한 더미 로그인 (실제로는 데이터베이스에서 확인)
      const user = {
        id: crypto.randomUUID(),
        email: email,
        name: "크루즈 사용자",
        avatar: null
      };

      // 세션에 사용자 정보 저장
      (req as any).session.user = user;
      res.json({ success: true, user });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "로그인 처리 중 오류가 발생했습니다." });
    }
  });

  // 회원가입 API
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { name, email, password, phone } = req.body;
      
      if (!name || !email || !password || !phone) {
        return res.status(400).json({ message: "모든 필드를 입력해주세요." });
      }

      // 이메일 형식 검증
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "올바른 이메일 형식이 아닙니다." });
      }

      // 비밀번호 길이 검증
      if (password.length < 6) {
        return res.status(400).json({ message: "비밀번호는 6자 이상이어야 합니다." });
      }

      // 간단한 더미 회원가입 (실제로는 데이터베이스에 저장)
      const user = {
        id: crypto.randomUUID(),
        name,
        email,
        phone,
        createdAt: new Date().toISOString()
      };

      res.json({ success: true, message: "회원가입이 완료되었습니다.", user });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "회원가입 처리 중 오류가 발생했습니다." });
    }
  });

  // 로그아웃 API
  app.post('/api/auth/logout', async (req, res) => {
    try {
      // 세션 삭제
      (req as any).session.destroy((err: any) => {
        if (err) {
          console.error("Logout error:", err);
          return res.status(500).json({ message: "로그아웃 처리 중 오류가 발생했습니다." });
        }
        res.json({ success: true, message: "로그아웃되었습니다." });
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "로그아웃 처리 중 오류가 발생했습니다." });
    }
  });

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
      // Add user ID if authenticated
      let bookingData = req.body;
      if (req.isAuthenticated && req.isAuthenticated()) {
        bookingData.userId = (req.user as any)?.claims?.sub;
      }

      const result = insertBookingSchema.safeParse(bookingData);
      if (!result.success) {
        return res.status(400).json({ 
          message: "Invalid booking data", 
          errors: result.error.issues 
        });
      }

      const booking = await storage.createBooking(result.data);
      res.status(201).json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  // Get user's bookings (authenticated route)
  app.get("/api/auth/bookings", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User ID not found" });
      }
      
      const bookings = await storage.getUserBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching user bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  // Stripe payment route for one-time payments
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
      });
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error creating payment intent: " + error.message });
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

  // 관리자용 모든 예약 조회
  app.get("/api/admin/bookings", async (req, res) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching all bookings:", error);
      res.status(500).json({ message: "Failed to fetch all bookings" });
    }
  });

  // 관리자 인증 미들웨어
  const isAdminAuthenticated = async (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: "관리자 인증이 필요합니다" });
    }

    try {
      const session = await adminStorage.getSessionByToken(token);
      if (!session) {
        return res.status(401).json({ message: "유효하지 않은 세션입니다" });
      }

      const admin = await adminStorage.getAdminById(session.adminId);
      if (!admin || !admin.isActive) {
        return res.status(401).json({ message: "관리자 계정이 비활성화되었습니다" });
      }

      req.admin = admin;
      next();
    } catch (error) {
      return res.status(401).json({ message: "인증 오류" });
    }
  };

  // 관리자 로그인 - 데이터베이스 기반
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      // 데이터베이스에서 관리자 계정 확인
      const admin = await adminStorage.getAdminByUsername(username);
      
      if (!admin || !admin.isActive) {
        return res.status(401).json({ message: "아이디 또는 비밀번호가 올바르지 않습니다" });
      }
      
      // 비밀번호 확인 (실제 운영에서는 해시 비교 사용)
      if (admin.password !== password) {
        return res.status(401).json({ message: "아이디 또는 비밀번호가 올바르지 않습니다" });
      }
      
      // 세션 생성
      const session = await adminStorage.createSession(admin.id);
      
      // 마지막 로그인 시간 업데이트
      await adminStorage.updateAdminLastLogin(admin.id);
      
      res.json({
        token: session.token,
        admin: {
          id: admin.id,
          username: admin.username,
          name: admin.fullName || admin.username,
          email: admin.email,
          role: admin.role
        }
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "로그인 처리 중 오류가 발생했습니다" });
    }
  });

  // 관리자 로그아웃
  app.post("/api/admin/logout", isAdminAuthenticated, async (req: any, res) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      if (token) {
        await adminStorage.deleteSession(token);
      }
      res.json({ message: "로그아웃되었습니다" });
    } catch (error) {
      res.status(500).json({ message: "로그아웃 처리 중 오류가 발생했습니다" });
    }
  });

  // 관리자 전용 - 모든 예약 조회
  app.get("/api/admin/bookings", isAdminAuthenticated, async (req, res) => {
    try {
      const allBookings = await storage.getAllBookings();
      res.json(allBookings);
    } catch (error) {
      console.error("Error fetching all bookings:", error);
      res.status(500).json({ message: "예약 목록 조회 실패" });
    }
  });

  // 관리자 전용 - 통계 정보
  app.get("/api/admin/stats", isAdminAuthenticated, async (req, res) => {
    try {
      const cruises = await storage.getCruises();
      const allBookings = await storage.getAllBookings();
      
      const stats = {
        totalCruises: cruises.length,
        totalBookings: allBookings.length,
        totalRevenue: allBookings.reduce((sum, booking) => sum + parseInt(booking.totalPrice), 0),
        activeUsers: new Set(allBookings.map(booking => booking.userId).filter(Boolean)).size,
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "통계 정보 조회 실패" });
    }
  });

  // 관리자 전용 - 예약 상태 업데이트
  app.patch("/api/admin/bookings/:id/status", isAdminAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ message: "상태값이 필요합니다" });
      }
      
      const updatedBooking = await storage.updateBookingStatus(id, status);
      
      if (!updatedBooking) {
        return res.status(404).json({ message: "예약을 찾을 수 없습니다" });
      }
      
      res.json(updatedBooking);
    } catch (error) {
      console.error("Error updating booking status:", error);
      res.status(500).json({ message: "예약 상태 업데이트 실패" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
