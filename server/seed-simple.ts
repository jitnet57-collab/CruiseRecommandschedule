import { db } from "./db";
import { cruiseLines, destinations, cruises } from "@shared/schema";
import { randomUUID } from "crypto";

async function seedDatabase() {
  console.log("시드 데이터를 삽입하고 있습니다...");

  // 크루즈 회사 데이터 삽입
  const cruiseLineData = [
    { name: "로열 캐리비안", logo: "", description: "세계 최대 크루즈선사" },
    { name: "MSC 크루즈", logo: "", description: "유럽 스타일의 럭셔리 크루즈" },
    { name: "노르웨이안 크루즈", logo: "", description: "자유로운 스타일의 크루즈" },
    { name: "프린세스 크루즈", logo: "", description: "프리미엄 크루즈 경험" },
    { name: "Klook", logo: "", description: "아시아 여행 액티비티 전문 플랫폼" },
    { name: "CruiseDirect", logo: "", description: "크루즈 전문 예약 및 비교 플랫폼" },
  ];

  const insertedCruiseLines = [];
  for (const line of cruiseLineData) {
    const [inserted] = await db.insert(cruiseLines).values({
      id: randomUUID(),
      ...line
    }).returning();
    insertedCruiseLines.push(inserted);
  }

  // 목적지 데이터 삽입 - 스키마에 맞게 모든 필수 필드 포함
  const destinationData = [
    { 
      name: "지중해", 
      region: "유럽", 
      description: "로마, 바르셀로나, 베네치아 등", 
      country: "이탈리아, 스페인, 프랑스", 
      popularPorts: ["로마(치비타베키아)", "바르셀로나", "마르세유"],
      averageTemp: 25,
      bestSeason: "4-10월"
    },
    { 
      name: "카리브해", 
      region: "중남미", 
      description: "바하마, 자메이카, 코수멜 등", 
      country: "바하마, 자메이카, 멕시코", 
      popularPorts: ["나소", "몬테고베이", "코수멜"],
      averageTemp: 28,
      bestSeason: "11-4월"
    },
    { 
      name: "일본", 
      region: "아시아", 
      description: "요코하마, 고베, 나가사키 등", 
      country: "일본", 
      popularPorts: ["요코하마", "고베", "나가사키"],
      averageTemp: 20,
      bestSeason: "3-5월, 9-11월"
    },
    { 
      name: "동남아시아", 
      region: "아시아", 
      description: "싱가포르, 푸켓, 랑카위 등", 
      country: "싱가포르, 태국, 말레이시아", 
      popularPorts: ["싱가포르", "푸켓", "페낭"],
      averageTemp: 30,
      bestSeason: "11-3월"
    }
  ];

  const insertedDestinations = [];
  for (const destination of destinationData) {
    const [inserted] = await db.insert(destinations).values({
      id: randomUUID(),
      ...destination
    }).returning();
    insertedDestinations.push(inserted);
  }

  // 크루즈 데이터 삽입
  const cruiseData = [
    {
      name: "지중해 7일 크루즈",
      description: "로마(치비타베키아), 플로렌스(리보르노), 프랑스(마르세유), 스페인(바르셀로나) 등을 방문하는 서부 지중해 크루즈입니다.",
      duration: 7,
      price: "1299000",
      capacity: 3000,
      departurePort: "부산",
      route: "부산 → 상하이 → 요코하마 → 부산",
      images: [],
      cabinType: "발코니객실",
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: true,
      departureDate: new Date("2024-03-15"),
      availableSpots: 2800,
      cruiseLineId: insertedCruiseLines[0].id,
      destinationId: insertedDestinations[0].id,
    },
    {
      name: "카리브해 10일 크루즈",
      description: "바하마, 자메이카, 코수멜을 방문하는 동부 카리브해 크루즈입니다.",
      duration: 10,
      price: "1899000",
      capacity: 2500,
      departurePort: "인천",
      route: "인천 → 오키나와 → 대만 → 홍콩 → 인천",
      images: [],
      cabinType: "바다전망객실",
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: true,
      departureDate: new Date("2024-04-20"),
      availableSpots: 2300,
      cruiseLineId: insertedCruiseLines[1].id,
      destinationId: insertedDestinations[1].id,
    },
    {
      name: "일본 5일 크루즈",
      description: "요코하마, 고베, 나가사키를 방문하는 일본 문화 체험 크루즈입니다.",
      duration: 5,
      price: "899000",
      capacity: 2000,
      departurePort: "부산",
      route: "부산 → 요코하마 → 고베 → 나가사키 → 부산",
      images: [],
      cabinType: "내측객실",
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실"],
      maxPassengers: 4,
      isPopular: true,
      departureDate: new Date("2024-05-10"),
      availableSpots: 1850,
      cruiseLineId: insertedCruiseLines[4].id,
      destinationId: insertedDestinations[2].id,
    },
    {
      name: "동남아시아 9일 크루즈",
      description: "싱가포르, 푸켓, 랑카위를 방문하는 열대 동남아시아 크루즈입니다.",
      duration: 9,
      price: "1599000",
      capacity: 2800,
      departurePort: "싱가포르",
      route: "싱가포르 → 푸켓 → 랑카위 → 페낭 → 싱가포르",
      images: [],
      cabinType: "스위트룸",
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: false,
      departureDate: new Date("2024-06-01"),
      availableSpots: 2650,
      cruiseLineId: insertedCruiseLines[5].id,
      destinationId: insertedDestinations[3].id,
    },
    {
      name: "부산 출발 동해 3일 크루즈",
      description: "부산에서 출발하여 울릉도와 독도 주변을 둘러보는 국내 크루즈입니다.",
      duration: 3,
      price: "599000",
      capacity: 1500,
      departurePort: "부산",
      route: "부산 → 울릉도 → 독도 → 부산",
      images: [],
      cabinType: "발코니객실",
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실"],
      maxPassengers: 4,
      isPopular: true,
      departureDate: new Date("2024-07-15"),
      availableSpots: 1200,
      cruiseLineId: insertedCruiseLines[2].id,
      destinationId: insertedDestinations[2].id,
    },
    {
      name: "인천 출발 서해 4일 크루즈",
      description: "인천에서 출발하여 중국 칭다오와 대련을 방문하는 서해 크루즈입니다.",
      duration: 4,
      price: "799000",
      capacity: 1800,
      departurePort: "인천",
      route: "인천 → 칭다오 → 대련 → 인천",
      images: [],
      cabinType: "바다전망객실",
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실"],
      maxPassengers: 4,
      isPopular: false,
      departureDate: new Date("2024-08-05"),
      availableSpots: 1650,
      cruiseLineId: insertedCruiseLines[3].id,
      destinationId: insertedDestinations[2].id,
    }
  ];

  for (const cruise of cruiseData) {
    await db.insert(cruises).values({
      id: randomUUID(),
      ...cruise
    });
  }

  console.log("시드 데이터 삽입이 완료되었습니다!");
}

seedDatabase()
  .then(() => {
    console.log("시드 스크립트가 성공적으로 완료되었습니다.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("시드 스크립트 실행 중 오류가 발생했습니다:", error);
    process.exit(1);
  });

export { seedDatabase };