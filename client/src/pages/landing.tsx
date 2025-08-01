import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { SearchForm } from "@/components/search-form";
import { CruiseCard } from "@/components/cruise-card";
import { ComparisonTable } from "@/components/comparison-table";
import { BookingModal } from "@/components/booking-modal";
import { LoginForm } from "@/components/login-form";
import { SignupForm } from "@/components/signup-form";
import { ActivityCircle } from "@/components/activity-circle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { SearchFormData, FilterState } from "@/lib/types";
import type { CruiseWithDetails, Destination, CruiseLine } from "@shared/schema";
import { SORT_OPTIONS, PRICE_RANGES, DURATION_OPTIONS } from "@/lib/types";
import { Anchor, MapPin, Calendar, Users, Star, Heart, Menu, User, Ship, Compass, CalendarCheck, ShoppingCart } from "lucide-react";



export default function Landing() {
  const [searchData, setSearchData] = useState<SearchFormData | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [],
    duration: [],
    cruiseLines: [],
  });
  const [sortBy, setSortBy] = useState("recommended");
  const [comparisonCruises, setComparisonCruises] = useState<CruiseWithDetails[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [bookingCruise, setBookingCruise] = useState<CruiseWithDetails | null>(null);
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Fetch cruises
  const { data: allCruises = [], isLoading: cruisesLoading } = useQuery<CruiseWithDetails[]>({
    queryKey: ["/api/cruises"],
    enabled: true,
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const cruises = allCruises.filter(cruise => {
    const departureDate = new Date(cruise.departureDate);
    return departureDate >= today;
  });

  // Fetch destinations
  const { data: destinations = [] } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  // Fetch cruise lines
  const { data: cruiseLines = [] } = useQuery<CruiseLine[]>({
    queryKey: ["/api/cruise-lines"],
  });

  // Get popular cruises (top 6)
  const popularCruises = cruises
    .filter(cruise => cruise.isPopular)
    .slice(0, 6);

  // 필터링된 크루즈 계산
  const filteredCruises = cruises.filter(cruise => {
    console.log('🚢 Filtering cruise:', cruise.name, { searchData, filters });
    
    // 검색 데이터 필터
    if (searchData) {
      const destStr = typeof cruise.destination === 'string' ? cruise.destination : '';
      const routeStr = cruise.route || '';
      const nameStr = cruise.name || '';
      
      console.log('🔍 Checking search filters:', {
        searchData,
        cruise: {
          name: cruise.name,
          destination: destStr,
          route: routeStr,
          cruiseLineId: cruise.cruiseLineId,
          departurePort: cruise.departurePort,
          capacity: cruise.capacity
        }
      });
      
      // 검색어 필터 (query) - 가장 넓은 범위로 검색
      if (searchData.query && searchData.query.trim()) {
        const searchTerm = searchData.query.toLowerCase();
        const matches = destStr.toLowerCase().includes(searchTerm) ||
                       routeStr.toLowerCase().includes(searchTerm) ||
                       nameStr.toLowerCase().includes(searchTerm) ||
                       cruise.departurePort.toLowerCase().includes(searchTerm) ||
                       cruise.cruiseLine.name.toLowerCase().includes(searchTerm);
        
        console.log('🎯 Query search result:', { 
          searchTerm, 
          matches,
          cruiseName: nameStr,
          destination: destStr,
          route: routeStr,
          departurePort: cruise.departurePort,
          cruiseLineName: cruise.cruiseLine.name
        });
        if (!matches) return false;
      }
      
      // 크루즈 라인 필터 (cruiseLineId)
      if (searchData.cruiseLineId && searchData.cruiseLineId !== 'all' && searchData.cruiseLineId !== '') {
        const matches = cruise.cruiseLineId === searchData.cruiseLineId;
        console.log('🚢 Cruise line filter result:', { 
          searchCruiseLineId: searchData.cruiseLineId, 
          cruiseCruiseLineId: cruise.cruiseLineId,
          matches 
        });
        if (!matches) return false;
      }
      
      // 목적지 검색 - query가 없을 때만 적용 (중복 방지)
      if (!searchData.query && searchData.destination && searchData.destination !== 'all' && searchData.destination !== '') {
        const searchTerm = searchData.destination.toLowerCase();
        const matches = destStr.toLowerCase().includes(searchTerm) ||
                       routeStr.toLowerCase().includes(searchTerm) ||
                       nameStr.toLowerCase().includes(searchTerm);
        
        console.log('🎯 Destination match result:', { searchTerm, matches });
        if (!matches) return false;
      }
      
      // 출발항 검색
      if (searchData.departurePort && searchData.departurePort !== 'all' && searchData.departurePort !== '') {
        const matches = cruise.departurePort.toLowerCase().includes(searchData.departurePort.toLowerCase());
        console.log('🛳️ Departure port filter result:', { 
          searchDeparturePort: searchData.departurePort,
          cruiseDeparturePort: cruise.departurePort,
          matches 
        });
        if (!matches) return false;
      }
      
      // 승객 수 검색
      if (searchData.passengers && searchData.passengers > 0 && cruise.capacity < searchData.passengers) {
        console.log('❌ Capacity insufficient:', { 
          searchPassengers: searchData.passengers, 
          cruiseCapacity: cruise.capacity 
        });
        return false;
      }
      
      // 출발일 검색
      if (searchData.departureDate && searchData.departureDate !== '') {
        const searchDate = new Date(searchData.departureDate);
        const cruiseDate = new Date(cruise.departureDate);
        const matches = cruiseDate.toDateString() === searchDate.toDateString();
        console.log('📅 Departure date filter result:', { 
          searchDate: searchData.departureDate,
          cruiseDate: cruise.departureDate,
          matches 
        });
        if (!matches) return false;
      }
    }
    
    // 가격 필터
    if (filters.priceRange.length > 0) {
      const price = parseInt(cruise.price);
      const matchesPrice = filters.priceRange.some(range => {
        if (range === "budget") return price < 500000;
        if (range === "mid") return price >= 500000 && price < 1000000;
        if (range === "luxury") return price >= 1000000;
        return false;
      });
      if (!matchesPrice) {
        console.log('❌ Price filter mismatch');
        return false;
      }
    }
    
    // 기간 필터
    if (filters.duration.length > 0) {
      const duration = cruise.duration;
      const matchesDuration = filters.duration.some(d => {
        if (d === "short") return duration <= 7;
        if (d === "medium") return duration > 7 && duration <= 14;
        if (d === "long") return duration > 14;
        return false;
      });
      if (!matchesDuration) {
        console.log('❌ Duration filter mismatch');
        return false;
      }
    }
    
    // 크루즈 라인 필터
    if (filters.cruiseLines.length > 0) {
      if (!filters.cruiseLines.includes(cruise.cruiseLineId)) {
        console.log('❌ Cruise line filter mismatch');
        return false;
      }
    }
    
    console.log('✅ Cruise passed all filters:', cruise.name);
    return true;
  });

  console.log('📊 Filtered results:', {
    total: cruises.length,
    filtered: filteredCruises.length,
    searchData,
    filters
  });

  const handleSearch = (data: SearchFormData) => {
    console.log('🔍 Search initiated:', data);
    
    // 검색 데이터 초기화 후 새로운 데이터 설정
    setSearchData(null);
    setFilters({
      priceRange: [],
      duration: [],
      cruiseLines: [],
    });
    
    setTimeout(() => {
      console.log('🔍 Setting search data:', data);
      setSearchData(data);
      
      // 검색 결과 섹션으로 스크롤
      setTimeout(() => {
        const resultsSection = document.getElementById('cruise-results');
        if (resultsSection) {
          console.log('📍 Scrolling to results section');
          resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          console.warn('❌ Results section not found');
        }
      }, 100);
      
      toast({
        title: "검색 완료",
        description: `검색 조건에 맞는 크루즈를 찾고 있습니다.`,
      });
    }, 50);
  };

  const handleDestinationClick = (destination: Destination) => {
    console.log('🎯 Destination clicked:', destination);
    
    // 검색 데이터 초기화
    setSearchData(null);
    setFilters({
      priceRange: [],
      duration: [],
      cruiseLines: [],
    });
    
    // 즉시 새로운 검색 데이터 설정
    setTimeout(() => {
      const newSearchData: SearchFormData = {
        query: destination.name,
        cruiseLineId: '',
        departurePort: '',
        destination: destination.name,
        departureDate: '',
        passengers: 2,
      };
      
      console.log('🔍 Setting destination search data:', newSearchData);
      setSearchData(newSearchData);
      
      // 검색 결과 섹션으로 스크롤
      setTimeout(() => {
        const resultsSection = document.getElementById('cruise-results');
        if (resultsSection) {
          resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      
      toast({
        title: "검색 완료",
        description: `${destination.name} 관련 크루즈를 검색했습니다.`,
      });
    }, 50);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50">
      {/* Hero Section */}
      <section className="relative min-h-screen bg-gradient-to-br from-violet-400 via-pink-400 to-cyan-400 overflow-hidden">
        {/* Activity Circle Components - 알래스카 랜드투어 & 크루즈선 */}
        <ActivityCircle 
          className="absolute top-20 left-12 w-64 h-64 cursor-pointer hover:scale-105 transition-transform duration-300"
          activities={[
            'https://images.unsplash.com/photo-1551524164-d365ac344398?w=400&h=400&fit=crop&crop=center', // 알래스카 빙하
            'https://images.unsplash.com/photo-1507272931001-fc06c17e4f43?w=400&h=400&fit=crop&crop=center', // 알래스카 산맥
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center', // 크루즈선 바다
            'https://images.unsplash.com/photo-1505455184862-554165e5f6ba?w=400&h=400&fit=crop&crop=center', // 피오르드
          ]}
          gradientColors="from-blue-300 to-cyan-400"
          glowColor="rgba(6, 182, 212, 0.8)"
          delay={0}
          duration={3}
          onClick={() => {
            console.log('🏔️ Alaska activity circle clicked');
            
            // 검색 데이터 초기화
            setSearchData(null);
            setFilters({
              priceRange: [],
              duration: [],
              cruiseLines: [],
            });
            
            // 즉시 알래스카 검색 데이터 설정
            setTimeout(() => {
              const newSearchData: SearchFormData = {
                query: '알래스카',
                cruiseLineId: '',
                departurePort: '',
                destination: '알래스카',
                departureDate: '',
                passengers: 2,
              };
              
              console.log('🔍 Setting Alaska search data:', newSearchData);
              setSearchData(newSearchData);
              
              // 검색 결과 섹션으로 스크롤
              setTimeout(() => {
                const resultsSection = document.getElementById('cruise-results');
                if (resultsSection) {
                  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }, 100);
              
              toast({
                title: "알래스카 크루즈 검색",
                description: "알래스카 관련 크루즈를 검색했습니다.",
              });
            }, 50);
          }}
        />
        <ActivityCircle 
          className="absolute top-24 right-16 w-56 h-56 cursor-pointer hover:scale-105 transition-transform duration-300"
          activities={[
            'https://images.unsplash.com/photo-1564123801-eea16ea4bb0e?w=400&h=400&fit=crop&crop=center', // 알래스카 독수리
            'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=400&h=400&fit=crop&crop=center', // 알래스카 곰
            'https://images.unsplash.com/photo-1520093754179-d93bcad79414?w=400&h=400&fit=crop&crop=center', // 알래스카 오로라
            'https://images.unsplash.com/photo-1442508748335-fde9c3c58e63?w=400&h=400&fit=crop&crop=center', // 바다 자연
          ]}
          gradientColors="from-orange-300 to-red-400"
          glowColor="rgba(255, 165, 0, 0.8)"
          delay={1}
          duration={4}
          onClick={() => {
            const wildlifeCruises = cruises.filter(cruise => {
              const destStr = typeof cruise.destination === 'string' ? cruise.destination : '';
              const routeStr = cruise.route || '';
              const nameStr = cruise.name || '';
              
              return destStr.toLowerCase().includes('야생동물') || 
                     destStr.toLowerCase().includes('자연') ||
                     routeStr.toLowerCase().includes('자연') ||
                     nameStr.toLowerCase().includes('야생');
            });
            if (wildlifeCruises.length > 0) {
              setBookingCruise(wildlifeCruises[0]);
            } else if (cruises.length > 0) {
              setBookingCruise(cruises[Math.floor(Math.random() * cruises.length)]);
            }
          }}
        />
        <ActivityCircle 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 cursor-pointer hover:scale-105 transition-transform duration-300"
          activities={[
            'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=400&fit=crop&crop=center', // 대형 크루즈선
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center', // 크루즈선 전경
            'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=400&h=400&fit=crop&crop=center', // 크루즈 수영장
            'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&crop=center', // 크루즈 풀 데크
          ]}
          gradientColors="from-purple-300 to-pink-400"
          glowColor="rgba(236, 72, 153, 0.8)"
          delay={2}
          duration={5}
          onClick={() => {
            // 인기 크루즈 또는 첫 번째 크루즈로 예약 화면 열기
            const popularCruise = cruises.find(cruise => cruise.isPopular);
            if (popularCruise) {
              setBookingCruise(popularCruise);
            } else if (cruises.length > 0) {
              setBookingCruise(cruises[0]);
            }
          }}
        />
        <ActivityCircle 
          className="absolute bottom-32 left-20 w-72 h-72 cursor-pointer hover:scale-105 transition-transform duration-300"
          activities={[
            'https://images.unsplash.com/photo-1514160547665-4f2c73fd3941?w=400&h=400&fit=crop&crop=center', // 개썰매 (사람손 없음)
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center', // 알래스카 썰매
            'https://images.unsplash.com/photo-1551524164-d365ac344398?w=400&h=400&fit=crop&crop=center', // 알래스카 빙하
            'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&h=400&fit=crop&crop=center', // 알래스카 자연경관
          ]}
          gradientColors="from-teal-300 to-blue-400"
          glowColor="rgba(20, 184, 166, 0.8)"
          delay={0.5}
          duration={3.5}
          hasBubbles={true}
          onClick={() => {
            const adventureCruises = cruises.filter(cruise => {
              const destStr = typeof cruise.destination === 'string' ? cruise.destination : '';
              const routeStr = cruise.route || '';
              const nameStr = cruise.name || '';
              
              return destStr.toLowerCase().includes('모험') || 
                     destStr.toLowerCase().includes('액티비티') ||
                     routeStr.toLowerCase().includes('모험') ||
                     nameStr.toLowerCase().includes('어드벤처');
            });
            if (adventureCruises.length > 0) {
              setBookingCruise(adventureCruises[0]);
            } else if (cruises.length > 0) {
              setBookingCruise(cruises[cruises.length - 1]);
            }
          }}
        />
        <ActivityCircle 
          className="absolute bottom-20 right-12 w-60 h-60 cursor-pointer hover:scale-105 transition-transform duration-300"
          activities={[
            'https://images.unsplash.com/photo-1548919973-5cef591cdbc9?w=400&h=400&fit=crop&crop=center', // 워터 슬라이드 (사람손 없음)
            'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?w=400&h=400&fit=crop&crop=center', // 크루즈 수영장
            'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop&crop=center', // 크루즈 풀 데크
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center', // 크루즈선 바다
          ]}
          gradientColors="from-yellow-300 to-orange-400"
          glowColor="rgba(255, 193, 7, 0.8)"
          delay={1.5}
          duration={4.5}
          hasBubbles={true}
          onClick={() => {
            const luxuryCruises = cruises.filter(cruise => {
              const destStr = typeof cruise.destination === 'string' ? cruise.destination : '';
              const routeStr = cruise.route || '';
              const nameStr = cruise.name || '';
              
              return destStr.toLowerCase().includes('럭셔리') || 
                     destStr.toLowerCase().includes('수영장') ||
                     routeStr.toLowerCase().includes('리조트') ||
                     nameStr.toLowerCase().includes('프리미엄');
            });
            if (luxuryCruises.length > 0) {
              setBookingCruise(luxuryCruises[0]);
            } else if (cruises.length > 0) {
              setBookingCruise(cruises[Math.floor(cruises.length / 2)]);
            }
          }}
        />
        
        {/* Sparkle Particles */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-white rounded-full animate-ping opacity-80" style={{ animationDelay: '0s', animationDuration: '2s' }}></div>
          <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-yellow-300 rounded-full animate-ping opacity-90" style={{ animationDelay: '0.3s', animationDuration: '1.5s' }}></div>
          <div className="absolute bottom-1/3 left-1/4 w-3 h-3 bg-pink-300 rounded-full animate-ping opacity-70" style={{ animationDelay: '0.7s', animationDuration: '2.5s' }}></div>
          <div className="absolute top-3/4 right-1/3 w-2 h-2 bg-cyan-300 rounded-full animate-ping opacity-85" style={{ animationDelay: '1s', animationDuration: '1.8s' }}></div>
          <div className="absolute top-10 left-3/4 w-1 h-1 bg-purple-300 rounded-full animate-ping opacity-95" style={{ animationDelay: '0.2s', animationDuration: '2.2s' }}></div>
          <div className="absolute bottom-20 right-20 w-2 h-2 bg-green-300 rounded-full animate-ping opacity-75" style={{ animationDelay: '1.3s', animationDuration: '1.7s' }}></div>
        </div>
        
        {/* Cruise Background with Creative Blend */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 mix-blend-multiply"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1920&h=1080&fit=crop&crop=center')`
          }}
        ></div>
        
        {/* Geometric Shapes with Glowing Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-10 left-20 w-16 h-16 border-4 border-white/60 rotate-45 animate-spin shadow-2xl" style={{ animationDuration: '20s', filter: 'drop-shadow(0 0 15px rgba(255, 255, 255, 0.6))' }}>
            <div className="absolute inset-0 border-2 border-yellow-300/50 animate-pulse"></div>
          </div>
          <div className="absolute bottom-20 right-10 w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 transform rotate-12 animate-pulse shadow-2xl" style={{ filter: 'drop-shadow(0 0 20px rgba(255, 165, 0, 0.8))' }}>
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-200 to-orange-300 animate-ping opacity-50"></div>
          </div>
          <div className="absolute top-1/2 left-10 w-8 h-20 bg-gradient-to-b from-pink-400 to-purple-500 rounded-full animate-pulse shadow-2xl" style={{ animationDelay: '1s', filter: 'drop-shadow(0 0 18px rgba(236, 72, 153, 0.7))' }}>
            <div className="absolute inset-0 bg-gradient-to-b from-pink-200 to-purple-300 rounded-full animate-ping opacity-40" style={{ animationDelay: '0.5s' }}></div>
          </div>
          <div className="absolute bottom-1/4 left-1/2 w-20 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full animate-bounce shadow-2xl" style={{ animationDelay: '2s', filter: 'drop-shadow(0 0 22px rgba(6, 182, 212, 0.8))' }}>
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-200 to-blue-300 rounded-full animate-ping opacity-60" style={{ animationDelay: '1s' }}></div>
          </div>
        </div>
        
        {/* Floating Emojis with Glowing Effects */}
        <div className="absolute top-20 right-1/4 text-4xl animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s', filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.8))' }}>
          🚢
          <div className="absolute inset-0 text-4xl opacity-30 animate-ping" style={{ animationDelay: '0.5s' }}>🚢</div>
        </div>
        <div className="absolute top-1/3 left-1/4 text-3xl animate-bounce" style={{ animationDelay: '1s', animationDuration: '4s', filter: 'drop-shadow(0 0 10px rgba(6, 182, 212, 0.8))' }}>
          🌊
          <div className="absolute inset-0 text-3xl opacity-30 animate-ping" style={{ animationDelay: '1.5s' }}>🌊</div>
        </div>
        <div className="absolute bottom-1/3 right-1/3 text-3xl animate-bounce" style={{ animationDelay: '2s', animationDuration: '3.5s', filter: 'drop-shadow(0 0 15px rgba(255, 215, 0, 1))' }}>
          ⭐
          <div className="absolute inset-0 text-3xl opacity-40 animate-ping" style={{ animationDelay: '2.5s' }}>⭐</div>
        </div>
        <div className="absolute top-1/2 right-20 text-2xl animate-bounce" style={{ animationDelay: '1.5s', animationDuration: '4.5s', filter: 'drop-shadow(0 0 12px rgba(255, 255, 255, 1))' }}>
          ✨
          <div className="absolute inset-0 text-2xl opacity-50 animate-ping" style={{ animationDelay: '2s' }}>✨</div>
        </div>
        
        {/* Additional Sparkle Emojis */}
        <div className="absolute top-32 left-1/2 text-xl animate-pulse" style={{ animationDelay: '0.3s', animationDuration: '2s', filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.9))' }}>💎</div>
        <div className="absolute bottom-1/4 right-1/4 text-lg animate-pulse" style={{ animationDelay: '1.7s', animationDuration: '2.8s', filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.9))' }}>🌟</div>
        <div className="absolute top-3/4 left-1/5 text-xl animate-pulse" style={{ animationDelay: '2.2s', animationDuration: '2.3s', filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.8))' }}>✨</div>

        <div className="container mx-auto px-4 relative z-30">
          <div className="flex justify-center items-center pt-8 mb-16 relative">
            {/* 로그인 버튼 - 좌측 상단 */}
            <div className="absolute left-0 top-0 flex items-center gap-4">
              <Dialog open={showLoginDialog} onOpenChange={(open) => {
                setShowLoginDialog(open);
                if (!open) {
                  setIsSignupMode(false);
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold px-6 py-3 rounded-full shadow-xl transform hover:scale-105 transition-all duration-200">
                    ✨ 로그인
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-center text-xl font-bold">
                      {isSignupMode ? "크루즈마켓 회원가입" : "크루즈마켓에 오신 것을 환영합니다"}
                    </DialogTitle>
                    <DialogDescription className="text-center text-gray-600">
                      {isSignupMode 
                        ? "회원가입하고 특별한 크루즈 여행을 시작하세요" 
                        : "이메일과 비밀번호로 로그인하여 크루즈 예약 서비스를 이용하세요"
                      }
                    </DialogDescription>
                  </DialogHeader>
                  <div className="px-6 pb-6">
                    {isSignupMode ? (
                      <SignupForm onSwitchToLogin={() => setIsSignupMode(false)} />
                    ) : (
                      <LoginForm onSwitchToSignup={() => setIsSignupMode(true)} />
                    )}
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button onClick={() => setLocation('/admin-login')} className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold px-6 py-3 rounded-full shadow-xl transform hover:scale-105 transition-all duration-200">
                🔧 관리자
              </Button>
            </div>
            
            {/* 중앙 로고 */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-r from-white to-cyan-100 rounded-full flex items-center justify-center shadow-2xl" style={{ filter: 'drop-shadow(0 0 20px rgba(255, 255, 255, 0.8))' }}>
                <Anchor className="w-8 h-8 text-cyan-600" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-white via-cyan-100 to-white bg-clip-text text-transparent" style={{ filter: 'drop-shadow(0 0 15px rgba(255, 255, 255, 0.9))' }}>
                크루즈마켓
              </h1>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="text-center py-20 md:py-32 relative">
            <div className="mb-8">
              <h2 className="text-6xl md:text-8xl font-black mb-6 leading-tight relative">
                <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 bg-clip-text text-transparent drop-shadow-2xl relative" style={{ filter: 'drop-shadow(0 0 20px rgba(139, 92, 246, 0.5))' }}>
                  바다 위의
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent animate-ping opacity-30"></div>
                </span>
                <br />
                <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 bg-clip-text text-transparent animate-pulse relative" style={{ filter: 'drop-shadow(0 0 25px rgba(236, 72, 153, 0.7))' }}>
                  특별한 여행 ✨
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-300 via-pink-300 to-purple-400 bg-clip-text text-transparent animate-ping opacity-40" style={{ animationDelay: '1s' }}></div>
                </span>
              </h2>
              <div className="flex justify-center items-center gap-4 mb-6">
                <div className="w-16 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full shadow-lg animate-pulse relative" style={{ filter: 'drop-shadow(0 0 10px rgba(236, 72, 153, 0.8))' }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full animate-ping opacity-50"></div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-2xl animate-bounce flex items-center justify-center text-xl relative" style={{ filter: 'drop-shadow(0 0 15px rgba(6, 182, 212, 0.9))' }}>
                  🌊
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-200 to-blue-300 rounded-full animate-ping opacity-40"></div>
                </div>
                <div className="w-16 h-2 bg-gradient-to-r from-pink-400 to-cyan-400 rounded-full shadow-lg animate-pulse relative" style={{ filter: 'drop-shadow(0 0 10px rgba(6, 182, 212, 0.8))' }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-200 to-cyan-200 rounded-full animate-ping opacity-50"></div>
                </div>
              </div>
            </div>
            
            <div className="text-xl md:text-3xl mb-12 max-w-4xl mx-auto font-medium leading-relaxed text-gray-800 drop-shadow-lg">
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent font-bold relative" style={{ filter: 'drop-shadow(0 0 15px rgba(139, 92, 246, 0.4))' }}>
                세계 최고의 크루즈 선사들
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent animate-ping opacity-20"></div>
              </span>과 함께하는
              <br />
              <span className="text-4xl font-black bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent relative" style={{ filter: 'drop-shadow(0 0 20px rgba(255, 165, 0, 0.6))' }}>
                꿈같은 바다 여행 🚢
                <div className="absolute inset-0 bg-gradient-to-r from-orange-300 to-pink-300 bg-clip-text text-transparent animate-ping opacity-30" style={{ animationDelay: '0.5s' }}></div>
              </span>을 시작하세요
            </div>

            {/* Search Form */}
            <div className="max-w-4xl mx-auto mb-16 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 via-pink-500/30 to-cyan-500/30 blur-3xl rounded-3xl animate-pulse"></div>
              <div className="relative bg-white/95 backdrop-blur-xl border-4 border-transparent bg-clip-padding rounded-3xl shadow-2xl p-8" style={{ background: 'linear-gradient(white, white) padding-box, linear-gradient(45deg, #8b5cf6, #ec4899, #06b6d4) border-box' }}>
                <SearchForm onSearch={handleSearch} />
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center relative group transform hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 to-pink-500/30 blur-xl rounded-2xl group-hover:blur-2xl"></div>
                <div className="relative bg-white/95 backdrop-blur-md rounded-2xl p-8 border-2 border-purple-200 shadow-2xl">
                  <div className="text-5xl mb-4">🚢</div>
                  <div className="text-4xl md:text-5xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">200+</div>
                  <div className="text-lg font-semibold text-gray-700">크루즈 선사</div>
                </div>
              </div>
              <div className="text-center relative group transform hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500/30 to-cyan-500/30 blur-xl rounded-2xl group-hover:blur-2xl"></div>
                <div className="relative bg-white/95 backdrop-blur-md rounded-2xl p-8 border-2 border-pink-200 shadow-2xl">
                  <div className="text-5xl mb-4">🎯</div>
                  <div className="text-4xl md:text-5xl font-black bg-gradient-to-r from-pink-600 to-cyan-600 bg-clip-text text-transparent mb-2">1000+</div>
                  <div className="text-lg font-semibold text-gray-700">여행 상품</div>
                </div>
              </div>
              <div className="text-center relative group transform hover:scale-105 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 blur-xl rounded-2xl group-hover:blur-2xl"></div>
                <div className="relative bg-white/95 backdrop-blur-md rounded-2xl p-8 border-2 border-cyan-200 shadow-2xl">
                  <div className="text-5xl mb-4">💝</div>
                  <div className="text-4xl md:text-5xl font-black bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-2">100K+</div>
                  <div className="text-lg font-semibold text-gray-700">만족한 고객</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">인기 여행지</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {destinations.slice(0, 6).map((destination) => (
              <Card 
                key={destination.id}
                className="cursor-pointer hover:shadow-lg transition-shadow group"
                onClick={() => handleDestinationClick(destination)}
              >
                <CardHeader className="p-0">
                  <div className="h-48 bg-gradient-to-br from-blue-400 to-blue-600 rounded-t-lg relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h4 className="text-xl font-bold">{destination.name}</h4>
                      <p className="text-sm opacity-90">{destination.region}</p>
                    </div>
                    <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full p-2">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <p className="text-gray-600 mb-4 line-clamp-2">{destination.description}</p>
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-gray-500">
                      크루즈 {destination.cruiseCount}개
                    </div>
                    <div className="text-lg font-bold text-blue-600">
                      {destination.startPrice ? `₩${parseInt(destination.startPrice).toLocaleString()}~` : '문의'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* All Available Cruises */}
      <section id="cruise-results" className="py-16 bg-gradient-to-br from-blue-50 to-purple-50 scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Ship className="w-8 h-8 text-blue-600" />
              <h3 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {searchData || filters.priceRange.length > 0 || filters.duration.length > 0 || filters.cruiseLines.length > 0
                  ? `검색 결과 (${filteredCruises.length}개)`
                  : "현재 예약 가능한 크루즈"}
              </h3>
            </div>
            <p className="text-lg text-gray-600">
              {searchData ? 
                `검색 조건에 맞는 크루즈를 찾았습니다` : 
                "지금 바로 예약할 수 있는 멋진 크루즈 여행을 찾아보세요"
              }
            </p>
            {searchData && (
              <div className="mt-4 flex flex-wrap gap-2">
                {searchData.query && (
                  <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm">
                    <span>검색어: "{searchData.query}"</span>
                  </div>
                )}
                {searchData.cruiseLineId && searchData.cruiseLineId !== 'all' && (
                  <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm">
                    <Ship className="w-4 h-4" />
                    <span>선택된 크루즈선사</span>
                  </div>
                )}
                {searchData.destination && searchData.destination !== 'all' && (
                  <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm">
                    <Compass className="w-4 h-4" />
                    <span>목적지: {searchData.destination}</span>
                  </div>
                )}
                {searchData.departurePort && searchData.departurePort !== 'all' && (
                  <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 px-4 py-2 rounded-full text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>출발항: {searchData.departurePort}</span>
                  </div>
                )}
                {searchData.passengers > 0 && (
                  <div className="inline-flex items-center gap-2 bg-cyan-100 text-cyan-800 px-4 py-2 rounded-full text-sm">
                    <Users className="w-4 h-4" />
                    <span>{searchData.passengers}명</span>
                  </div>
                )}
                {searchData.departureDate && (
                  <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-800 px-4 py-2 rounded-full text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(searchData.departureDate).toLocaleDateString('ko-KR')}</span>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {cruisesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-48 w-full" />
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-4" />
                    <div className="flex justify-between">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCruises.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(searchData || filters.priceRange.length > 0 || filters.duration.length > 0 || filters.cruiseLines.length > 0 
                ? filteredCruises : cruises.slice(0, 12)).map((cruise) => (
                <Card 
                  key={cruise.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow group"
                  onClick={() => setBookingCruise(cruise)}
                >
                  <CardHeader className="p-0">
                    <div className="h-36 bg-gradient-to-br from-blue-400 to-blue-600 rounded-t-lg relative overflow-hidden">
                      <img 
                        src={cruise.image || ''} 
                        alt={cruise.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.style.display = 'none';
                          const nextElement = target.nextElementSibling as HTMLElement;
                          if (nextElement) {
                            nextElement.style.display = 'flex';
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors hidden items-center justify-center">
                        <Anchor className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute bottom-1 left-1 text-white">
                        <div className="flex items-center gap-0.5 text-xs bg-black/40 backdrop-blur-sm rounded px-1.5 py-0.5">
                          <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{cruise.rating}</span>
                        </div>
                      </div>
                      <div className="absolute top-1 right-1 bg-white/20 backdrop-blur-sm rounded-full p-1">
                        <Heart className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-sm line-clamp-1 flex-1">{cruise.name}</h4>
                      <Button
                        size="sm"
                        variant="outline"
                        className="ml-2 h-8 w-8 p-0 bg-blue-50 hover:bg-blue-100 border-blue-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          setBookingCruise(cruise);
                        }}
                      >
                        <CalendarCheck className="w-3.5 h-3.5 text-blue-600" />
                      </Button>
                    </div>
                    <div className="text-xs text-gray-500 mb-2 flex items-start">
                      <MapPin className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2 leading-tight">{cruise.route}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-400 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {cruise.duration}일
                      </div>
                      <div className="text-sm font-bold text-blue-600">
                        ₩{Math.floor(parseInt(cruise.price) / 10000)}만
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="flex flex-col items-center gap-4">
                <Ship className="w-16 h-16 text-gray-300" />
                <div>
                  <p className="text-gray-500 text-lg mb-2">
                    {searchData ? "검색 조건에 맞는 크루즈를 찾을 수 없습니다." : "현재 예약 가능한 크루즈가 없습니다."}
                  </p>
                  {searchData && (
                    <Button 
                      onClick={() => {
                        setSearchData(null);
                        setFilters({ priceRange: [], duration: [], cruiseLines: [] });
                      }}
                      variant="outline"
                      className="mt-2"
                    >
                      <Compass className="w-4 h-4 mr-2" />
                      전체 크루즈 보기
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">왜 크루즈마켓인가요?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-bold mb-4">최고의 가격 보장</h4>
              <p className="text-gray-600">
                전 세계 크루즈 가격을 실시간으로 비교하여 최적의 가격을 제공합니다.
              </p>
            </Card>
            
            <Card className="text-center p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-bold mb-4">맞춤형 추천</h4>
              <p className="text-gray-600">
                여행 선호도와 예산에 맞는 완벽한 크루즈를 찾아드립니다.
              </p>
            </Card>
            
            <Card className="text-center p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-bold mb-4">간편한 예약</h4>
              <p className="text-gray-600">
                복잡한 절차 없이 몇 번의 클릭만으로 크루즈 예약을 완료하세요.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Anchor className="w-6 h-6" />
            <span className="text-xl font-bold">크루즈마켓</span>
          </div>
          <p className="text-gray-400 mb-4">
            전 세계 최고의 크루즈 여행을 한곳에서
          </p>
          <p className="text-sm text-gray-500">
            © 2025 크루즈마켓. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Booking Modal */}
      <BookingModal
        cruise={bookingCruise}
        isOpen={!!bookingCruise}
        onClose={() => setBookingCruise(null)}
      />

      {/* Login/Signup Dialog */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{isSignupMode ? "회원가입" : "로그인"}</DialogTitle>
            <DialogDescription>
              {isSignupMode ? "새 계정을 만들어 크루즈를 예약하세요" : "계정에 로그인하여 예약을 진행하세요"}
            </DialogDescription>
          </DialogHeader>
          {isSignupMode ? (
            <SignupForm onSwitchToLogin={() => setIsSignupMode(false)} />
          ) : (
            <LoginForm onSwitchToSignup={() => setIsSignupMode(true)} />
          )}
          <div className="text-center text-sm text-gray-600">
            {isSignupMode ? "이미 계정이 있으신가요?" : "계정이 없으신가요?"}
            <Button 
              variant="link" 
              className="p-0 ml-1 h-auto font-normal"
              onClick={() => setIsSignupMode(!isSignupMode)}
            >
              {isSignupMode ? "로그인" : "회원가입"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Comparison Modal */}
      {showComparison && (
        <Dialog open={showComparison} onOpenChange={setShowComparison}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>크루즈 비교</DialogTitle>
            </DialogHeader>
            <ComparisonTable 
              cruises={comparisonCruises}
              onBook={(cruise) => setBookingCruise(cruise)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}