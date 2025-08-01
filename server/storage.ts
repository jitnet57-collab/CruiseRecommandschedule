import { type CruiseLine, type InsertCruiseLine, type Destination, type InsertDestination, type Cruise, type InsertCruise, type CruiseWithDetails, type Booking, type InsertBooking, type SearchFilters, type User, type UpsertUser, type BookingWithCruise } from "@shared/schema";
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
  getUserBookings(userId: string): Promise<BookingWithCruise[]>;
  getAllBookings(): Promise<BookingWithCruise[]>;

  // Users (for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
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
      { name: "드림 크루즈", logo: "", description: "아시아 최고급 크루즈 라인" },
      { name: "디즈니 크루즈", logo: "", description: "가족 친화적 프리미엄 크루즈" },
      { name: "프린세스 크루즈", logo: "", description: "프리미엄 크루즈 경험" },
      { name: "스타 크루즈", logo: "", description: "아시아 크루즈 전문" },
      { name: "MSC 크루즈", logo: "", description: "유럽 스타일의 럭셔리 크루즈" },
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
      { name: "아시아", region: "Asia", description: "싱가포르, 홍콩, 일본의 다채로운 문화와 맛집을 경험하세요", image: "", cruiseCount: 38, startPrice: "346900" },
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
      // 로얄 캐리비안 크루즈들 (Klook 기반)
      {
        name: "오베이션 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 푸켓 → 페낭 → 쿠알라룸푸르",
        duration: 4,
        capacity: 4905,
        price: "562800",
        originalPrice: "632100",
        discount: 11,
        rating: "4.7",
        reviewCount: 1523,
        cabinType: "내부 객실",
        image: "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 4개", "레스토랑 15개", "스카이다이빙 시뮬레이터", "범퍼카"],
        departureDate: new Date("2025-02-28"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "엔터테인먼트", "무료 WiFi"],
        isPopular: true,
        availableSpots: 150,
        interiorPrice: "562800",
        oceanViewPrice: "731640",
        balconyPrice: "900480",
        suitePrice: "1238160",
        platform: "Klook",
        bookingUrl: "https://www.klook.com/activity/ovation-of-the-seas/",
      },
      {
        name: "네비게이터 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 푸켓 → 페낭",
        duration: 3,
        capacity: 3807,
        price: "346900",
        originalPrice: "346900",
        discount: 0,
        rating: "4.5",
        reviewCount: 892,
        cabinType: "내부 객실",
        image: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 3개", "레스토랑 12개", "암벽등반", "서핑 시뮬레이터"],
        departureDate: new Date("2025-03-15"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "엔터테인먼트"],
        isPopular: false,
        availableSpots: 80,
        interiorPrice: "346900",
        oceanViewPrice: "450970",
        balconyPrice: "555040",
        suitePrice: "762380",
        platform: "CruiseDirect",
        bookingUrl: "https://www.cruisedirect.com/navigator-of-the-seas/",
      },
      {
        name: "스펙트럼 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[1], // 아시아
        route: "홍콩 → 상하이 → 후쿠오카 → 나고야",
        duration: 5,
        capacity: 4246,
        price: "397200",
        originalPrice: "397200",
        discount: 0,
        rating: "4.6",
        reviewCount: 1247,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 3개", "레스토랑 18개", "VR 게임", "카지노"],
        departureDate: new Date("2025-04-20"),
        departurePort: "홍콩",
        inclusions: ["모든 식사", "엔터테인먼트", "포트차지"],
        isPopular: true,
        availableSpots: 95,
        interiorPrice: "397200",
        oceanViewPrice: "516360",
        balconyPrice: "635520",
        suitePrice: "873840",
        platform: "Viator",
        bookingUrl: "https://www.viator.com/spectrum-of-the-seas/",
      },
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
        image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 4개", "레스토랑 20개", "쇼핑몰", "아이스링크"],
        departureDate: new Date("2025-05-10"),
        departurePort: "바르셀로나",
        inclusions: ["모든 식사", "엔터테인먼트", "키즈클럽"],
        isPopular: true,
        availableSpots: 150,
        interiorPrice: "1890000",
        oceanViewPrice: "2457000",
        balconyPrice: "3024000",
        suitePrice: "4158000",
        platform: "Expedia",
        bookingUrl: "https://www.expedia.com/harmony-of-the-seas/",
      },
      // 겐팅드림 크루즈 (Dream Cruises)
      {
        name: "겐팅드림 크루즈",
        cruiseLineId: cruiseLineIds[1],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 페낭 → 랑카위 → 푸켓",
        duration: 4,
        capacity: 3352,
        price: "707100",
        originalPrice: "707100",
        discount: 0,
        rating: "4.4",
        reviewCount: 2068,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1571501679680-de32f1e7aad4?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 3개", "레스토랑 35개", "스파", "카지노", "할랄 식단"],
        departureDate: new Date("2025-06-05"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "와이파이", "포트차지"],
        isPopular: true,
        availableSpots: 75,
        interiorPrice: "707100",
        oceanViewPrice: "919230",
        balconyPrice: "1131360",
        suitePrice: "1555620",
        platform: "GetYourGuide",
        bookingUrl: "https://www.getyourguide.com/genting-dream-cruise/",
      },
      // 디즈니 어드벤처 크루즈
      {
        name: "디즈니 어드벤처 크루즈 3박",
        cruiseLineId: cruiseLineIds[2],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 말레이시아 → 태국",
        duration: 3,
        capacity: 1254,
        price: "785500",
        originalPrice: "785500",
        discount: 0,
        rating: "4.9",
        reviewCount: 456,
        cabinType: "스위트",
        image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=600&fit=crop&crop=center",
        amenities: ["디즈니 캐릭터 쇼", "키즈클럽", "수영장 2개", "레스토랑 8개"],
        departureDate: new Date("2025-06-20"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "디즈니 엔터테인먼트", "키즈 액티비티"],
        isPopular: true,
        availableSpots: 45,
        interiorPrice: "785500",
        oceanViewPrice: "1021150",
        balconyPrice: "1256800",
        suitePrice: "1728100",
      },
      {
        name: "디즈니 어드벤처 크루즈 4박",
        cruiseLineId: cruiseLineIds[2],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 빈탄섬 → 바탐섬 → 쿠알라룸푸르",
        duration: 4,
        capacity: 1254,
        price: "1053500",
        originalPrice: "1053500",
        discount: 0,
        rating: "4.9",
        reviewCount: 634,
        cabinType: "스위트",
        image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&h=600&fit=crop&crop=center",
        amenities: ["디즈니 캐릭터 쇼", "키즈클럽", "수영장 2개", "레스토랑 8개"],
        departureDate: new Date("2025-07-15"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "디즈니 엔터테인먼트", "키즈 액티비티"],
        isPopular: true,
        availableSpots: 38,
        interiorPrice: "1053500",
        oceanViewPrice: "1369550",
        balconyPrice: "1685600",
        suitePrice: "2317700",
      },
      // 프린세스 크루즈
      {
        name: "디스커버리 프린세스",
        cruiseLineId: cruiseLineIds[3],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 도쿄 → 요코하마 → 고베",
        duration: 12,
        capacity: 3660,
        price: "1786200",
        originalPrice: "2322000",
        discount: 23,
        rating: "4.7",
        reviewCount: 892,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1605538883669-825200433431?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 4개", "레스토랑 15개", "스파", "골프 시뮬레이터"],
        departureDate: new Date("2025-08-10"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "엔터테인먼트", "포트차지"],
        isPopular: true,
        availableSpots: 65,
        interiorPrice: "1786200",
        oceanViewPrice: "2322060",
        balconyPrice: "2857920",
        suitePrice: "3929640",
      },
      // 스타 크루즈
      {
        name: "스타 보이저 크루즈",
        cruiseLineId: cruiseLineIds[4],
        destinationId: destinationIds[1], // 아시아
        route: "홍콩 → 마카오 → 홍콩",
        duration: 2,
        capacity: 1870,
        price: "234500",
        originalPrice: "234500",
        discount: 0,
        rating: "4.2",
        reviewCount: 456,
        cabinType: "내부 객실",
        image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 2개", "레스토랑 8개", "카지노", "쇼핑몰"],
        departureDate: new Date("2025-09-15"),
        departurePort: "홍콩",
        inclusions: ["모든 식사", "엔터테인먼트"],
        isPopular: false,
        availableSpots: 85,
        interiorPrice: "234500",
        oceanViewPrice: "304850",
        balconyPrice: "375200",
        suitePrice: "515900",
      },
      {
        name: "MSC 시사이드",
        cruiseLineId: cruiseLineIds[5],
        destinationId: destinationIds[0], // 지중해
        route: "베니스 → 두브로브니크 → 코르푸 → 바리",
        duration: 7,
        capacity: 5179,
        price: "2450000",
        originalPrice: "2450000",
        discount: 0,
        rating: "4.6",
        reviewCount: 1892,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 3개", "레스토랑 15개", "스파", "카지노"],
        departureDate: new Date("2025-10-05"),
        departurePort: "베니스",
        inclusions: ["모든 식사", "와이파이", "포트차지"],
        isPopular: false,
        availableSpots: 75,
        interiorPrice: "2450000",
        oceanViewPrice: "3185000",
        balconyPrice: "3920000",
        suitePrice: "5390000",
      },
      // 추가 지중해 크루즈
      {
        name: "코스타 파시나",
        cruiseLineId: cruiseLineIds[5],
        destinationId: destinationIds[0], // 지중해
        route: "바르셀로나 → 마르세유 → 제노바 → 로마",
        duration: 8,
        capacity: 3014,
        price: "1890000",
        originalPrice: "2100000",
        discount: 10,
        rating: "4.4",
        reviewCount: 512,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 3개", "레스토랑 12개", "스파", "극장"],
        departureDate: new Date("2025-06-20"),
        departurePort: "바르셀로나",
        inclusions: ["모든 식사", "엔터테인먼트", "포트차지"],
        isPopular: true,
        availableSpots: 42,
        interiorPrice: "1890000",
        oceanViewPrice: "2457000",
        balconyPrice: "3024000",
        suitePrice: "4158000",
      },
      // 북유럽 크루즈
      {
        name: "노르웨이안 에픽",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[3], // 북유럽
        route: "코펜하겐 → 베르겐 → 게이랑게르 → 플롬",
        duration: 10,
        capacity: 4228,
        price: "3200000",
        originalPrice: "3600000",
        discount: 11,
        rating: "4.6",
        reviewCount: 1245,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&h=600&fit=crop&crop=center",
        amenities: ["노르웨이 피오르드 뷰", "수영장 4개", "레스토랑 20개", "스파"],
        departureDate: new Date("2025-07-01"),
        departurePort: "코펜하겐",
        inclusions: ["모든 식사", "엔터테인먼트", "피오르드 가이드 투어"],
        isPopular: true,
        availableSpots: 28,
        interiorPrice: "3200000",
        oceanViewPrice: "4160000",
        balconyPrice: "5120000",
        suitePrice: "7040000",
      },
      // 카리브해 크루즈
      {
        name: "심포니 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[2], // 카리브해
        route: "마이애미 → 코즈멜 → 로아탄 → 코스타 마야",
        duration: 7,
        capacity: 5518,
        price: "1650000",
        originalPrice: "1850000",
        discount: 11,
        rating: "4.8",
        reviewCount: 2156,
        cabinType: "내부 객실",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop&crop=center",
        amenities: ["워터슬라이드", "서핑 시뮬레이터", "수영장 5개", "레스토랑 25개"],
        departureDate: new Date("2025-05-15"),
        departurePort: "마이애미",
        inclusions: ["모든 식사", "엔터테인먼트", "포트차지"],
        isPopular: true,
        availableSpots: 73,
        interiorPrice: "1650000",
        oceanViewPrice: "2145000",
        balconyPrice: "2640000",
        suitePrice: "3630000",
      },
      // 알래스카 크루즈
      {
        name: "블리스 알래스카",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[4], // 알래스카
        route: "시애틀 → 주노 → 스캐그웨이 → 케치칸 → 빅토리아",
        duration: 7,
        capacity: 3963,
        price: "2800000",
        originalPrice: "3100000",
        discount: 10,
        rating: "4.7",
        reviewCount: 892,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&crop=center",
        amenities: ["빙하 뷰 라운지", "수영장 3개", "레스토랑 18개", "야생동물 관찰데크"],
        departureDate: new Date("2025-06-01"),
        departurePort: "시애틀",
        inclusions: ["모든 식사", "빙하 투어", "야생동물 가이드"],
        isPopular: true,
        availableSpots: 15,
        interiorPrice: "2800000",
        oceanViewPrice: "3640000",
        balconyPrice: "4480000",
        suitePrice: "6160000",
      },
      // 더 많은 로얄 캐리비안 크루즈
      {
        name: "보이저 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 방콕 → 코 사무이 → 페낭",
        duration: 6,
        capacity: 3114,
        price: "689000",
        originalPrice: "750000",
        discount: 8,
        rating: "4.6",
        reviewCount: 1856,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1511593358241-7eea1f3c84e5?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 3개", "레스토랑 14개", "미니 골프", "암벽등반"],
        departureDate: new Date("2025-09-15"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "엔터테인먼트", "무료 WiFi"],
        isPopular: true,
        availableSpots: 125,
      },
      {
        name: "마리너 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[1], // 아시아
        route: "상하이 → 후쿠오카 → 부산 → 제주",
        duration: 5,
        capacity: 3384,
        price: "458900",
        originalPrice: "458900",
        discount: 0,
        rating: "4.4",
        reviewCount: 967,
        cabinType: "내부 객실",
        image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 2개", "레스토랑 11개", "스파", "피트니스"],
        departureDate: new Date("2025-08-20"),
        departurePort: "상하이",
        inclusions: ["모든 식사", "엔터테인먼트"],
        isPopular: false,
        availableSpots: 88,
      },
      // 더 많은 드림 크루즈
      {
        name: "월드 드림 크루즈",
        cruiseLineId: cruiseLineIds[1],
        destinationId: destinationIds[1], // 아시아
        route: "홍콩 → 싱가포르 → 쿠알라룸푸르 → 페낭",
        duration: 7,
        capacity: 3376,
        price: "892100",
        originalPrice: "892100",
        discount: 0,
        rating: "4.5",
        reviewCount: 1543,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 4개", "레스토랑 28개", "스파", "카지노", "키즈클럽"],
        departureDate: new Date("2025-11-10"),
        departurePort: "홍콩",
        inclusions: ["모든 식사", "무료 WiFi", "포트차지"],
        isPopular: true,
        availableSpots: 67,
      },
      {
        name: "노르웨이안 에픽",
        cruiseLineId: cruiseLineIds[5],
        destinationId: destinationIds[0], // 지중해
        route: "로마 → 플로렌스 → 칸 → 팔마 → 바르셀로나",
        duration: 9,
        capacity: 4100,
        price: "2120000",
        originalPrice: "2120000",
        discount: 0,
        rating: "4.7",
        reviewCount: 3156,
        cabinType: "해양뷰 객실",
        image: "https://images.unsplash.com/photo-1548781721-c61d8da5b4cb?w=800&h=600&fit=crop&crop=center",
        amenities: ["수영장 5개", "레스토랑 18개", "볼링장", "록클라이밍"],
        departureDate: new Date("2025-08-10"),
        departurePort: "로마",
        inclusions: ["모든 식사", "음료패키지", "와이파이"],
        isPopular: true,
        availableSpots: 200,
      },
      {
        name: "볼텍스 오브 더 시즈",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[2], // 카리브해
        route: "마이애미 → 코즈멜 → 자메이카 → 바하마",
        duration: 7,
        capacity: 5400,
        price: "1650000",
        originalPrice: "1950000",
        discount: 15,
        rating: "4.9",
        reviewCount: 4231,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1596969837041-31c1ab5b0a8c?w=800&h=600&fit=crop&crop=center",
        amenities: ["워터슬라이드", "서핑 시뮬레이터", "레스토랑 25개", "쇼핑몰"],
        departureDate: new Date("2025-09-05"),
        departurePort: "마이애미",
        inclusions: ["모든 식사", "엔터테인먼트", "수상 스포츠"],
        isPopular: true,
        availableSpots: 320,
      },
      {
        name: "아시아 드림",
        cruiseLineId: cruiseLineIds[1],
        destinationId: destinationIds[1], // 아시아
        route: "싱가포르 → 방콕 → 호치민 → 홍콩",
        duration: 10,
        capacity: 3200,
        price: "2890000",
        originalPrice: "2890000",
        discount: 0,
        rating: "4.5",
        reviewCount: 1456,
        cabinType: "스위트룸",
        image: "https://images.unsplash.com/photo-1605408499391-6368c628ef42?w=800&h=600&fit=crop&crop=center",
        amenities: ["스파", "요가 스튜디오", "아시안 레스토랑", "문화 체험"],
        departureDate: new Date("2025-10-12"),
        departurePort: "싱가포르",
        inclusions: ["모든 식사", "문화 투어", "스파 서비스"],
        isPopular: false,
        availableSpots: 89,
      },
      {
        name: "일본 벚꽃 크루즈",
        cruiseLineId: cruiseLineIds[3],
        destinationId: destinationIds[1], // 아시아
        route: "도쿄 → 오사카 → 부산 → 상하이",
        duration: 6,
        capacity: 2800,
        price: "2320000",
        originalPrice: "2320000",
        discount: 0,
        rating: "4.7",
        reviewCount: 987,
        cabinType: "해양뷰 객실",
        image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop&crop=center",
        amenities: ["온천", "사케 바", "스시 레스토랑", "전통 공연"],
        departureDate: new Date("2025-04-08"),
        departurePort: "도쿄",
        inclusions: ["모든 식사", "온천 이용", "문화 공연"],
        isPopular: true,
        availableSpots: 145,
      },
      {
        name: "클룩 스페셜 - 홍콩 섬 투어",
        cruiseLineId: cruiseLineIds[4], // Klook
        destinationId: destinationIds[1], // 아시아
        route: "홍콩 → 마카오 → 심천 → 홍콩",
        duration: 3,
        capacity: 1200,
        price: "980000",
        originalPrice: "1150000",
        discount: 15,
        rating: "4.6",
        reviewCount: 756,
        cabinType: "내부 객실",
        image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&crop=center",
        amenities: ["딤섬 레스토랑", "카지노", "쇼핑몰", "전망대"],
        departureDate: new Date("2025-05-20"),
        departurePort: "홍콩",
        inclusions: ["모든 식사", "입장료", "가이드 투어"],
        isPopular: false,
        availableSpots: 67,
      },
      {
        name: "크루즈다이렉트 - 알래스카 빙하 크루즈",
        cruiseLineId: cruiseLineIds[5], // CruiseDirect
        destinationId: destinationIds[4], // 알래스카
        route: "시애틀 → 주노 → 케치칸 → 스캐그웨이",
        duration: 12,
        capacity: 4500,
        price: "3450000",
        originalPrice: "3850000",
        discount: 10,
        rating: "4.8",
        reviewCount: 2134,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop&crop=center",
        amenities: ["빙하 전망대", "야생동물 관찰", "온천", "스파"],
        departureDate: new Date("2025-07-15"),
        departurePort: "시애틀",
        inclusions: ["모든 식사", "빙하 투어", "야생동물 가이드"],
        isPopular: true,
        availableSpots: 234,
      },
      {
        name: "클룩 익스클루시브 - 발리 선셋 크루즈",
        cruiseLineId: cruiseLineIds[4], // Klook
        destinationId: destinationIds[1], // 아시아
        route: "발리 → 길리 섬 → 롬복 → 발리",
        duration: 4,
        capacity: 800,
        price: "1280000",
        originalPrice: "1280000",
        discount: 0,
        rating: "4.4",
        reviewCount: 423,
        cabinType: "해양뷰 객실",
        image: "https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=800&h=600&fit=crop&crop=center",
        amenities: ["인피니티 풀", "스노클링", "바비큐 레스토랑", "요가 데크"],
        departureDate: new Date("2025-08-25"),
        departurePort: "발리",
        inclusions: ["모든 식사", "스노클링 장비", "요가 클래스"],
        isPopular: false,
        availableSpots: 42,
      },
      // 북유럽 크루즈 추가
      {
        name: "노르딕 피오르드 익스플로러",
        cruiseLineId: cruiseLineIds[0],
        destinationId: destinationIds[3], // 북유럽
        route: "코펜하겐 → 오슬로 → 베르겐 → 플람 → 스톡홀름",
        duration: 8,
        capacity: 3200,
        price: "2500000",
        originalPrice: "2780000",
        discount: 10,
        rating: "4.8",
        reviewCount: 1245,
        cabinType: "발코니 객실",
        image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=center",
        amenities: ["피오르드 뷰 라운지", "북유럽 요리", "사우나", "오로라 관측 데크"],
        departureDate: new Date("2025-06-20"),
        departurePort: "코펜하겐",
        inclusions: ["모든 식사", "피오르드 투어", "문화 가이드"],
        isPopular: true,
        availableSpots: 180,
        interiorPrice: "2500000",
        oceanViewPrice: "3200000",
        balconyPrice: "4100000",
        suitePrice: "5800000",
      },
      // 추가 카리브해 크루즈
      {
        name: "트로피컬 파라다이스",
        cruiseLineId: cruiseLineIds[2],
        destinationId: destinationIds[2], // 카리브해
        route: "마이애미 → 바베이도스 → 세인트루시아 → 아루바 → 쿠라사오",
        duration: 9,
        capacity: 2800,
        price: "1890000",
        originalPrice: "1890000",
        discount: 0,
        rating: "4.6",
        reviewCount: 1678,
        cabinType: "해양뷰 객실",
        image: "https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?w=800&h=600&fit=crop&crop=center",
        amenities: ["워터파크", "카리브 바", "수영장 4개", "스노클링 센터"],
        departureDate: new Date("2025-03-15"),
        departurePort: "마이애미",
        inclusions: ["모든 식사", "해양 스포츠", "섬 투어"],
        isPopular: true,
        availableSpots: 95,
        interiorPrice: "1890000",
        oceanViewPrice: "2340000",
        balconyPrice: "2980000",
        suitePrice: "4250000",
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
        availableSpots: cruise.availableSpots,
        interiorPrice: cruise.interiorPrice || null,
        oceanViewPrice: cruise.oceanViewPrice || null,
        balconyPrice: cruise.balconyPrice || null,
        suitePrice: cruise.suitePrice || null,
        platform: cruise.platform || "크루즈마켓",
        bookingUrl: cruise.bookingUrl || null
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
    const destination: Destination = { 
      id,
      name: insertDestination.name,
      region: insertDestination.region,
      description: insertDestination.description || null,
      image: insertDestination.image || null,
      cruiseCount: insertDestination.cruiseCount || null,
      startPrice: insertDestination.startPrice || null
    };
    this.destinations.set(id, destination);
    return destination;
  }

  async getCruises(filters?: SearchFilters): Promise<CruiseWithDetails[]> {
    let results = Array.from(this.cruises.values());

    // 현재 날짜 이후의 크루즈만 필터링
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    results = results.filter(cruise => {
      const departureDate = new Date(cruise.departureDate);
      return departureDate >= today;
    });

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

      if (filters.departureDate) {
        const filterDate = new Date(filters.departureDate);
        results = results.filter(cruise => {
          const cruiseDate = new Date(cruise.departureDate);
          return cruiseDate >= filterDate;
        });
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
    const cruise: Cruise = { 
      id,
      name: insertCruise.name,
      image: insertCruise.image || null,
      rating: insertCruise.rating || null,
      cruiseLineId: insertCruise.cruiseLineId,
      destinationId: insertCruise.destinationId,
      route: insertCruise.route,
      duration: insertCruise.duration,
      capacity: insertCruise.capacity,
      price: insertCruise.price,
      originalPrice: insertCruise.originalPrice || null,
      discount: insertCruise.discount || null,
      reviewCount: insertCruise.reviewCount || null,
      cabinType: insertCruise.cabinType,
      amenities: (insertCruise.amenities as string[]) || [],
      departureDate: insertCruise.departureDate,
      departurePort: insertCruise.departurePort,
      inclusions: (insertCruise.inclusions as string[]) || [],
      isPopular: insertCruise.isPopular || false,
      availableSpots: insertCruise.availableSpots,
      interiorPrice: insertCruise.interiorPrice || null,
      oceanViewPrice: insertCruise.oceanViewPrice || null,
      balconyPrice: insertCruise.balconyPrice || null,
      suitePrice: insertCruise.suitePrice || null,
      platform: insertCruise.platform || "크루즈마켓",
      bookingUrl: insertCruise.bookingUrl || null
    };
    this.cruises.set(id, cruise);
    return cruise;
  }

  async getPopularCruises(): Promise<CruiseWithDetails[]> {
    // 현재 날짜 이후의 크루즈만 필터링
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const popular = Array.from(this.cruises.values())
      .filter(cruise => {
        const departureDate = new Date(cruise.departureDate);
        return cruise.isPopular && departureDate >= today;
      });
      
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
      cruiseName: insertBooking.cruiseName || cruise?.name || "",
      cabinType: insertBooking.cabinType || "스탠다드",
      duration: insertBooking.duration || cruise?.duration || 0,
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

  async getUserBookings(userId: string): Promise<BookingWithCruise[]> {
    const userBookings = Array.from(this.bookings.values()).filter(booking => booking.userId === userId);
    
    // Join with cruise details
    return userBookings.map(booking => {
      const cruise = this.cruises.get(booking.cruiseId);
      let cruiseWithDetails: CruiseWithDetails | undefined = undefined;
      
      if (cruise) {
        cruiseWithDetails = {
          ...cruise,
          cruiseLine: this.cruiseLines.get(cruise.cruiseLineId)!,
          destination: this.destinations.get(cruise.destinationId)!,
        };
      }
      
      return {
        ...booking,
        cruise: cruiseWithDetails,
      };
    });
  }

  // 관리자용 모든 예약 조회
  async getAllBookings(): Promise<BookingWithCruise[]> {
    const allBookings = Array.from(this.bookings.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
    
    return allBookings.map(booking => {
      const cruise = this.cruises.get(booking.cruiseId);
      let cruiseWithDetails: CruiseWithDetails | undefined = undefined;
      
      if (cruise) {
        cruiseWithDetails = {
          ...cruise,
          cruiseLine: this.cruiseLines.get(cruise.cruiseLineId)!,
          destination: this.destinations.get(cruise.destinationId)!,
        };
      }
      
      return {
        ...booking,
        cruise: cruiseWithDetails,
      };
    });
  }

  // 관리자용 예약 상태 업데이트
  async updateBookingStatus(bookingId: string, status: string): Promise<Booking | null> {
    const booking = this.bookings.get(bookingId);
    if (!booking) return null;
    
    const updatedBooking = {
      ...booking,
      status,
      updatedAt: new Date()
    };
    
    this.bookings.set(bookingId, updatedBooking);
    return updatedBooking;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.email === email) {
        return user;
      }
    }
    return undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // 이메일로 기존 사용자 확인
    if (userData.email) {
      const existingUser = await this.getUserByEmail(userData.email);
      if (existingUser) {
        // 기존 사용자 정보 업데이트
        const updatedUser: User = {
          ...existingUser,
          firstName: userData.firstName || existingUser.firstName,
          lastName: userData.lastName || existingUser.lastName,
          profileImageUrl: userData.profileImageUrl || existingUser.profileImageUrl,
          updatedAt: new Date(),
        };
        this.users.set(updatedUser.id, updatedUser);
        return updatedUser;
      }
    }

    // 새 사용자 생성
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      stripeCustomerId: userData.stripeCustomerId || null,
      stripeSubscriptionId: userData.stripeSubscriptionId || null,
      role: userData.role || "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.users.set(user.id, user);
    return user;
  }
}

export const storage = new MemStorage();
