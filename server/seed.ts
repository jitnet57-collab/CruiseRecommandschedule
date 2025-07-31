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

  // 목적지 데이터 삽입
  const destinationData = [
    { name: "지중해", description: "로마, 바르셀로나, 베네치아 등" },
    { name: "카리브해", description: "바하마, 자메이카, 코수멜 등" },
    { name: "알래스카", description: "주노, 케치칸, 스카그웨이 등" },
    { name: "노르웨이 피오르드", description: "가이랑에르, 플램, 베르겐 등" },
    { name: "아시아", description: "싱가포르, 홍콩, 부산 등" },
    { name: "일본", description: "요코하마, 고베, 나가사키 등" },
    { name: "북유럽", description: "발틱해, 스톡홀름, 헬싱키 등" },
    { name: "동남아시아", description: "태국, 베트남, 말레이시아 등" },
    { name: "캐나다/뉴잉글랜드", description: "퀘벡, 핼리팩스, 보스턴 등" },
    { name: "호주/뉴질랜드", description: "시드니, 멜버른, 오클랜드 등" },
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
      departurePort: "부산",
      route: "부산 → 상하이 → 요코하마 → 부산",
      images: [],
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: true,
      cruiseLineId: insertedCruiseLines[0].id,
      destinationId: insertedDestinations[0].id,
    },
    {
      name: "카리브해 10일 크루즈",
      description: "바하마, 자메이카, 코수멜을 방문하는 동부 카리브해 크루즈입니다.",
      duration: 10,
      price: "1899000",
      departurePort: "인천",
      route: "인천 → 오키나와 → 대만 → 홍콩 → 인천",
      images: [],
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: true,
      cruiseLineId: insertedCruiseLines[1].id,
      destinationId: insertedDestinations[1].id,
    },
    {
      name: "알래스카 14일 크루즈",
      description: "주노, 케치칸, 스카그웨이 등 알래스카의 아름다운 자연을 탐험하는 크루즈입니다.",
      duration: 14,
      price: "2899000",
      departurePort: "시애틀",
      route: "시애틀 → 주노 → 케치칸 → 스카그웨이 → 시애틀",
      images: [],
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: false,
      cruiseLineId: insertedCruiseLines[2].id,
      destinationId: insertedDestinations[2].id,
    },
    {
      name: "노르웨이 피오르드 12일 크루즈",
      description: "가이랑에르 피오르드와 플람을 방문하는 장관의 노르웨이 피오르드 크루즈입니다.",
      duration: 12,
      price: "2599000",
      departurePort: "코펜하겐",
      route: "코펜하겐 → 가이랑에르 → 플람 → 베르겐 → 코펜하겐",
      images: [],
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: true,
      cruiseLineId: insertedCruiseLines[3].id,
      destinationId: insertedDestinations[3].id,
    },
    {
      name: "일본 5일 크루즈",
      description: "요코하마, 고베, 나가사키를 방문하는 일본 문화 체험 크루즈입니다.",
      duration: 5,
      price: "899000",
      departurePort: "부산",
      route: "부산 → 요코하마 → 고베 → 나가사키 → 부산",
      images: [],
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실"],
      maxPassengers: 4,
      isPopular: true,
      cruiseLineId: insertedCruiseLines[4].id,
      destinationId: insertedDestinations[5].id,
    },
    {
      name: "동남아시아 9일 크루즈",
      description: "싱가포르, 푸켓, 랑카위를 방문하는 열대 동남아시아 크루즈입니다.",
      duration: 9,
      price: "1599000",
      departurePort: "싱가포르",
      route: "싱가포르 → 푸켓 → 랑카위 → 페낭 → 싱가포르",
      images: [],
      cabinTypes: ["내측객실", "바다전망객실", "발코니객실", "스위트룸"],
      maxPassengers: 4,
      isPopular: false,
      cruiseLineId: insertedCruiseLines[5].id,
      destinationId: insertedDestinations[7].id,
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

// 스크립트로 실행될 때만 시드 실행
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