import { type CruiseLine, type InsertCruiseLine, type Destination, type InsertDestination, type Cruise, type InsertCruise, type CruiseWithDetails, type Booking, type InsertBooking, type SearchFilters, type User, type UpsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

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

  // Bookings
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getUserBookings(userId: string): Promise<Booking[]>;

  // Users (for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
}

export class MemStorage implements IStorage {
  private cruiseLines: Map<string, CruiseLine>;
  private destinations: Map<string, Destination>;
  private cruises: Map<string, Cruise>;
  private bookings: Map<string, Booking>;
  private users: Map<string, User>;

  constructor() {
    this.cruiseLines = new Map();
    this.destinations = new Map();
    this.cruises = new Map();
    this.bookings = new Map();
    this.users = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed cruise lines
    const cruiseLineData = [
      { name: "로열 캐리비안", logo: "", description: "세계 최대 크루즈선사" },
      { name: "MSC 크루즈", logo: "", description: "유럽 스타일의 럭셔리 크루즈" },
      { name: "노르웨이안 크루즈", logo: "", description: "자유로운 스타일의 크루즈" },
      { name: "프린세스 크루즈", logo: "", description: "프리미엄 크루즈 경험" },
      { name: "Klook", logo: "", description: "아시아 여행 액티비티 전문 플랫폼" },
      { name: "CruiseDirect", logo: "", description: "크루즈 전문 예약 및 비교 플랫폼" },
    ];

    cruiseLineData.forEach(line => {
      const id = randomUUID();
      this.cruiseLines.set(id, { 
        id, 
        name: line.name,
        logo: line.logo || null,
        description: line.description || null
      });
    });

    // Seed destinations
    const destinationData = [
      { name: "지중해", region: "Europe", description: "이탈리아, 스페인, 그리스의 아름다운 항구 도시들을 탐험하세요", image: "", cruiseCount: 47, startPrice: "1200000" },
      { name: "카리브해", region: "Caribbean", description: "열대 낙원의 아름다운 섬들과 맑은 바다를 만나보세요", image: "", cruiseCount: 62, startPrice: "1450000" },
      { name: "북유럽", region: "Northern Europe", description: "노르웨이 피오르드와 발틱해의 장엄한 자연을 경험하세요", image: "", cruiseCount: 28, startPrice: "2100000" },
      { name: "알래스카", region: "Alaska", description: "빙하와 야생동물의 장관을 감상할 수 있는 특별한 여행", image: "", cruiseCount: 19, startPrice: "2800000" },
    ];

    destinationData.forEach(dest => {
      const id = randomUUID();
      this.destinations.set(id, { 
        id, 
        name: dest.name,
        region: dest.region,
        description: dest.description || null,
        image: dest.image || null,
        cruiseCount: dest.cruiseCount || null,
        startPrice: dest.startPrice || null
      });
    });

    // Seed cruises
    const cruiseLineIds = Array.from(this.cruiseLines.keys());
    const destinationIds = Array.from(this.destinations.keys());

    const cruiseData = [
      {
        name: "하모니 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[0],
        route: "바르셀로나 → 로마 → 나폴리 → 마르세유",
        duration: 8,
        capacity: 6780,
        price: "1890000",
        originalPrice: "2220000",
        discount: 15,
        rating: "4.8",
        reviewCount: 2347,
        cabinType: "내부 객실",
        image: "",
        amenities: ["수영장 4개", "레스토랑 20개", "쇼핑몰", "아이스링크"],
        departureDate: new Date("2024-06-15"),
        departurePort: "바르셀로나",
        inclusions: ["모든 식사", "엔터테인먼트", "키즈클럽"],
        isPopular: true,
        availableSpots: 150,
      },
      {
        name: "MSC 시사이드",
        cruiseLineId: cruiseLineIds[1],
        destinationId: destinationIds[0],
        route: "베니스 → 두브로브니크 → 코르푸 → 바리",
        duration: 7,
        capacity: 5179,
        price: "2450000",
        originalPrice: "2450000",
        discount: 0,
        rating: "4.6",
        reviewCount: 1892,
        cabinType: "발코니 객실",
        image: "",
        amenities: ["수영장 3개", "레스토랑 15개", "스파", "카지노"],
        departureDate: new Date("2024-07-20"),
        departurePort: "베니스",
        inclusions: ["모든 식사", "와이파이", "포트차지"],
        isPopular: false,
        availableSpots: 75,
      },
      {
        name: "노르웨이안 에픽",
        cruiseLineId: cruiseLineIds[2],
        destinationId: destinationIds[0],
        route: "로마 → 플로렌스 → 칸 → 팔마 → 바르셀로나",
        duration: 9,
        capacity: 4100,
        price: "2120000",
        originalPrice: "2120000",
        discount: 0,
        rating: "4.7",
        reviewCount: 3156,
        cabinType: "해양뷰 객실",
        image: "",
        amenities: ["수영장 5개", "레스토랑 18개", "볼링장", "록클라이밍"],
        departureDate: new Date("2024-08-10"),
        departurePort: "로마",
        inclusions: ["모든 식사", "음료패키지", "와이파이"],
        isPopular: true,
        availableSpots: 200,
      },
      {
        name: "볼텍스 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[1],
        route: "마이애미 → 코즈멜 → 자메이카 → 바하마",
        duration: 7,
        capacity: 5400,
        price: "1650000",
        originalPrice: "1950000",
        discount: 15,
        rating: "4.9",
        reviewCount: 4231,
        cabinType: "발코니 객실",
        image: "",
        amenities: ["워터슬라이드", "서핑 시뮬레이터", "레스토랑 25개", "쇼핑몰"],
        departureDate: new Date("2024-09-05"),
        departurePort: "마이애미",
        inclusions: ["모든 식사", "엔터테인먼트", "수상 스포츠"],
        isPopular: true,
        availableSpots: 320,
      },
      {
        name: "아시아 드림",
        cruiseLineId: cruiseLineIds[1],
        destinationId: destinationIds[0],
        route: "싱가포르 → 방콕 → 호치민 → 홍콩",
        duration: 10,
        capacity: 3200,
        price: "2890000",
        originalPrice: "2890000",
        discount: 0,
        rating: "4.5",
        reviewCount: 1456,
        cabinType: "스위트룸",
        image: "",
        amenities: ["스파", "요가 스튜디오", "아시안 레스토랑", "문화 체험"],
        departureDate: new Date("2024-10-12"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "문화 투어", "스파 서비스"],
        isPopular: false,
        availableSpots: 89,
      },
      {
        name: "일본 벚꽃 크루즈",
        cruiseLineId: cruiseLineIds[3],
        destinationId: destinationIds[0],
        route: "도쿄 → 오사카 → 부산 → 상하이",
        duration: 6,
        capacity: 2800,
        price: "2320000",
        originalPrice: "2320000",
        discount: 0,
        rating: "4.7",
        reviewCount: 987,
        cabinType: "해양뷰 객실",
        image: "",
        amenities: ["온천", "사케 바", "스시 레스토랑", "전통 공연"],
        departureDate: new Date("2024-04-08"),
        departurePort: "도쿄",
        inclusions: ["모든 식사", "온천 이용", "문화 공연"],
        isPopular: true,
        availableSpots: 145,
      },
      {
        name: "클룩 스페셜 - 홍콩 섬 투어",
        cruiseLineId: cruiseLineIds[4], // Klook
        destinationId: destinationIds[0],
        route: "홍콩 → 마카오 → 심천 → 홍콩",
        duration: 3,
        capacity: 1200,
        price: "980000",
        originalPrice: "1150000",
        discount: 15,
        rating: "4.6",
        reviewCount: 756,
        cabinType: "내부 객실",
        image: "",
        amenities: ["딤섬 레스토랑", "카지노", "쇼핑몰", "전망대"],
        departureDate: new Date("2024-05-20"),
        departurePort: "홍콩",
        inclusions: ["모든 식사", "입장료", "가이드 투어"],
        isPopular: false,
        availableSpots: 67,
      },
      {
        name: "크루즈다이렉트 - 알래스카 빙하 크루즈",
        cruiseLineId: cruiseLineIds[5], // CruiseDirect
        destinationId: destinationIds[3], // Alaska
        route: "시애틀 → 주노 → 케치칸 → 스캐그웨이",
        duration: 12,
        capacity: 4500,
        price: "3450000",
        originalPrice: "3850000",
        discount: 10,
        rating: "4.8",
        reviewCount: 2134,
        cabinType: "발코니 객실",
        image: "",
        amenities: ["빙하 전망대", "야생동물 관찰", "온천", "스파"],
        departureDate: new Date("2024-07-15"),
        departurePort: "시애틀",
        inclusions: ["모든 식사", "빙하 투어", "야생동물 가이드"],
        isPopular: true,
        availableSpots: 234,
      },
      {
        name: "클룩 익스클루시브 - 발리 선셋 크루즈",
        cruiseLineId: cruiseLineIds[4], // Klook
        destinationId: destinationIds[0],
        route: "발리 → 길리 섬 → 롬복 → 발리",
        duration: 4,
        capacity: 800,
        price: "1280000",
        originalPrice: "1280000",
        discount: 0,
        rating: "4.4",
        reviewCount: 423,
        cabinType: "해양뷰 객실",
        image: "",
        amenities: ["인피니티 풀", "스노클링", "바비큐 레스토랑", "요가 데크"],
        departureDate: new Date("2024-08-25"),
        departurePort: "발리",
        inclusions: ["모든 식사", "스노클링 장비", "요가 클래스"],
        isPopular: false,
        availableSpots: 42,
      }
    ];

    cruiseData.forEach(cruise => {
      const id = randomUUID();
      this.cruises.set(id, { 
        id, 
        name: cruise.name,
        cruiseLineId: cruise.cruiseLineId,
        destinationId: cruise.destinationId,
        route: cruise.route,
        duration: cruise.duration,
        capacity: cruise.capacity,
        price: cruise.price,
        originalPrice: cruise.originalPrice || null,
        discount: cruise.discount || null,
        rating: cruise.rating,
        reviewCount: cruise.reviewCount || null,
        cabinType: cruise.cabinType,
        image: cruise.image || null,
        amenities: cruise.amenities || [],
        departureDate: cruise.departureDate,
        departurePort: cruise.departurePort,
        inclusions: cruise.inclusions || [],
        isPopular: cruise.isPopular || false,
        availableSpots: cruise.availableSpots
      });
    });
  }

  async getCruiseLines(): Promise<CruiseLine[]> {
    return Array.from(this.cruiseLines.values());
  }

  async getCruiseLine(id: string): Promise<CruiseLine | undefined> {
    return this.cruiseLines.get(id);
  }

  async createCruiseLine(insertCruiseLine: InsertCruiseLine): Promise<CruiseLine> {
    const id = randomUUID();
    const cruiseLine: CruiseLine = { 
      id, 
      name: insertCruiseLine.name,
      logo: insertCruiseLine.logo || null,
      description: insertCruiseLine.description || null
    };
    this.cruiseLines.set(id, cruiseLine);
    return cruiseLine;
  }

  async getDestinations(): Promise<Destination[]> {
    return Array.from(this.destinations.values());
  }

  async getDestination(id: string): Promise<Destination | undefined> {
    return this.destinations.get(id);
  }

  async createDestination(insertDestination: InsertDestination): Promise<Destination> {
    const id = randomUUID();
    const destination: Destination = { ...insertDestination, id };
    this.destinations.set(id, destination);
    return destination;
  }

  async getCruises(filters?: SearchFilters): Promise<CruiseWithDetails[]> {
    let results = Array.from(this.cruises.values());

    if (filters) {
      if (filters.destination) {
        results = results.filter(cruise => {
          const destination = this.destinations.get(cruise.destinationId);
          return destination?.name.includes(filters.destination!) || destination?.region.includes(filters.destination!);
        });
      }
      
      if (filters.cruiseLineId) {
        results = results.filter(cruise => cruise.cruiseLineId === filters.cruiseLineId);
      }
      
      if (filters.duration) {
        results = results.filter(cruise => cruise.duration === filters.duration);
      }
      
      if (filters.minPrice) {
        results = results.filter(cruise => parseFloat(cruise.price) >= filters.minPrice!);
      }
      
      if (filters.maxPrice) {
        results = results.filter(cruise => parseFloat(cruise.price) <= filters.maxPrice!);
      }

      if (filters.departurePort) {
        results = results.filter(cruise => cruise.departurePort.includes(filters.departurePort!));
      }
    }

    // Add cruise line and destination details
    return results.map(cruise => ({
      ...cruise,
      cruiseLine: this.cruiseLines.get(cruise.cruiseLineId)!,
      destination: this.destinations.get(cruise.destinationId)!,
    }));
  }

  async getCruise(id: string): Promise<CruiseWithDetails | undefined> {
    const cruise = this.cruises.get(id);
    if (!cruise) return undefined;

    return {
      ...cruise,
      cruiseLine: this.cruiseLines.get(cruise.cruiseLineId)!,
      destination: this.destinations.get(cruise.destinationId)!,
    };
  }

  async createCruise(insertCruise: InsertCruise): Promise<Cruise> {
    const id = randomUUID();
    const cruise: Cruise = { ...insertCruise, id };
    this.cruises.set(id, cruise);
    return cruise;
  }

  async getPopularCruises(): Promise<CruiseWithDetails[]> {
    const popular = Array.from(this.cruises.values()).filter(cruise => cruise.isPopular);
    return popular.map(cruise => ({
      ...cruise,
      cruiseLine: this.cruiseLines.get(cruise.cruiseLineId)!,
      destination: this.destinations.get(cruise.destinationId)!,
    }));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const cruise = this.cruises.get(insertBooking.cruiseId);
    const now = new Date();
    
    // Parse dates if they are strings
    const bookingDate = insertBooking.bookingDate ? new Date(insertBooking.bookingDate) : now;
    const departureDate = insertBooking.departureDate ? new Date(insertBooking.departureDate) : (cruise?.departureDate || null);
    const returnDate = insertBooking.returnDate ? new Date(insertBooking.returnDate) : null;
    
    const booking: Booking = { 
      id,
      cruiseId: insertBooking.cruiseId,
      userId: insertBooking.userId || null,
      customerName: insertBooking.customerName,
      customerEmail: insertBooking.customerEmail,
      customerPhone: insertBooking.customerPhone || null,
      passengers: insertBooking.passengers,
      specialRequests: insertBooking.specialRequests || null,
      totalPrice: insertBooking.totalPrice,
      paymentIntentId: insertBooking.paymentIntentId || null,
      paymentStatus: insertBooking.paymentStatus || "pending",
      status: insertBooking.status || "pending",
      // 새로운 상세 정보 추가
      bookingDate: bookingDate,
      bookingTime: insertBooking.bookingTime || now.toTimeString().slice(0, 5),
      cruiseName: insertBooking.cruiseName || cruise?.name || null,
      cabinType: insertBooking.cabinType || "스탠다드",
      duration: insertBooking.duration || cruise?.duration || null,
      departureDate: departureDate,
      returnDate: returnDate,
      createdAt: now
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.userId === userId);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id);
    const user: User = {
      id: userData.id,
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.users.set(userData.id, user);
    return user;
  }
}

export const storage = new MemStorage();
