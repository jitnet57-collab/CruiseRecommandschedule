import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { SearchForm } from "@/components/search-form";
import { PRICE_RANGES, DURATION_OPTIONS } from "@/lib/types";
import { CruiseCard } from "@/components/cruise-card";
import { ComparisonTable } from "@/components/comparison-table";
import { BookingModal } from "@/components/booking-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { SearchFormData, FilterState } from "@/lib/types";
import type { CruiseWithDetails, Destination, CruiseLine } from "@shared/schema";
import { SORT_OPTIONS } from "@/lib/types";

export default function Home() {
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
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Fetch cruises - 현재 날짜 이후의 크루즈만 필터링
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

  const handleSearch = (data: SearchFormData) => {
    setSearchData(data);
  };

  const handleViewDetails = (cruiseId: string) => {
    // Navigate to cruise detail page
    setLocation(`/cruise/${cruiseId}`);
  };

  const handleAddToCompare = (cruiseId: string) => {
    const cruise = cruises.find(c => c.id === cruiseId);
    if (cruise) {
      if (comparisonCruises.find(c => c.id === cruiseId)) {
        toast({
          title: "이미 비교 목록에 있습니다",
          description: "해당 크루즈는 이미 비교 목록에 추가되어 있습니다.",
        });
      } else if (comparisonCruises.length >= 3) {
        toast({
          title: "비교 제한",
          description: "최대 3개의 크루즈까지 비교할 수 있습니다.",
          variant: "destructive",
        });
      } else {
        setComparisonCruises([...comparisonCruises, cruise]);
        setShowComparison(true);
        toast({
          title: "비교 목록에 추가",
          description: `${cruise.name}이(가) 비교 목록에 추가되었습니다.`,
        });
      }
    }
  };

  const handleBooking = async (cruiseId: string) => {
    const cruise = cruises.find(c => c.id === cruiseId) || comparisonCruises.find(c => c.id === cruiseId);
    if (cruise) {
      setBookingCruise(cruise);
    }
  };

  const filteredAndSortedCruises = cruises
    .filter(cruise => {
      // Search-based filtering - 향상된 유사 검색
      if (searchData?.departurePort && searchData.departurePort !== "all" && searchData.departurePort !== "") {
        const searchTerm = searchData.departurePort.toLowerCase();
        const routeMatches = cruise.route.toLowerCase().includes(searchTerm) ||
                           cruise.departurePort.toLowerCase().includes(searchTerm) ||
                           // 부분 일치 검색
                           searchTerm.split(' ').some(word => 
                             cruise.route.toLowerCase().includes(word) || 
                             cruise.departurePort.toLowerCase().includes(word)
                           );
        if (!routeMatches) return false;
      }

      if (searchData?.destination && searchData.destination !== "all" && searchData.destination !== "") {
        const searchTerm = searchData.destination.toLowerCase().trim();
        
        // 특정 지역/도시에 대한 정확한 매칭만 허용
        let destinationMatches = false;
        
        // 지역별 정확한 매칭 - 해당 지역만 포함하고 다른 지역 제외
        if (searchTerm === '지중해') {
          destinationMatches = (cruise.destination.region.includes('지중해') || cruise.route.includes('지중해')) &&
                               // 아시아 지역 완전 제외
                               !cruise.destination.region.includes('아시아') && !cruise.route.includes('아시아') &&
                               !cruise.destination.region.includes('동남아') && !cruise.route.includes('동남아') &&
                               !cruise.destination.name.includes('싱가포르') && !cruise.route.includes('싱가포르') &&
                               !cruise.destination.name.includes('홍콩') && !cruise.route.includes('홍콩');
        } else if (searchTerm === '카리브해' || searchTerm === '카리브') {
          destinationMatches = (cruise.destination.region.includes('카리브') || cruise.route.includes('카리브')) &&
                               !cruise.destination.region.includes('지중해') && !cruise.route.includes('지중해') &&
                               !cruise.destination.region.includes('아시아') && !cruise.route.includes('아시아');
        } else if (searchTerm === '북유럽') {
          destinationMatches = (cruise.destination.region.includes('북유럽') || cruise.route.includes('북유럽')) &&
                               !cruise.destination.region.includes('지중해') && !cruise.route.includes('지중해') &&
                               !cruise.destination.region.includes('아시아') && !cruise.route.includes('아시아');
        } else if (searchTerm === '알래스카') {
          destinationMatches = (cruise.destination.region.includes('알래스카') || cruise.route.includes('알래스카')) &&
                               !cruise.destination.region.includes('지중해') && !cruise.route.includes('지중해') &&
                               !cruise.destination.region.includes('아시아') && !cruise.route.includes('아시아');
        } else if (searchTerm === '동남아시아' || searchTerm === '동남아') {
          destinationMatches = cruise.destination.region.includes('동남아') || cruise.route.includes('동남아');
        } else if (searchTerm === '아시아') {
          destinationMatches = (cruise.destination.region.includes('아시아') || cruise.route.includes('아시아') || 
                               cruise.destination.region.includes('동남아') || cruise.route.includes('동남아') ||
                               cruise.destination.name.includes('싱가포르') || cruise.route.includes('싱가포르') ||
                               cruise.destination.name.includes('홍콩') || cruise.route.includes('홍콩') ||
                               cruise.destination.name.includes('일본') || cruise.route.includes('일본')) &&
                               // 다른 지역 완전 제외
                               !cruise.destination.region.includes('지중해') && !cruise.route.includes('지중해') &&
                               !cruise.destination.region.includes('북유럽') && !cruise.route.includes('북유럽') &&
                               !cruise.destination.region.includes('카리브') && !cruise.route.includes('카리브') &&
                               !cruise.destination.region.includes('알래스카') && !cruise.route.includes('알래스카') &&
                               // 유럽 도시들 제외
                               !cruise.destination.name.includes('베니스') && !cruise.route.includes('베니스') &&
                               !cruise.destination.name.includes('바르셀로나') && !cruise.route.includes('바르셀로나') &&
                               !cruise.destination.name.includes('로마') && !cruise.route.includes('로마') &&
                               !cruise.destination.name.includes('그리스') && !cruise.route.includes('그리스');
        } else if (searchTerm === '노르웨이') {
          destinationMatches = cruise.destination.region.includes('노르웨이') || cruise.route.includes('노르웨이');
        } 
        // 도시별 정확한 매칭
        else if (searchTerm === '싱가포르') {
          destinationMatches = cruise.destination.name.includes('싱가포르') || cruise.route.includes('싱가포르');
        } else if (searchTerm === '홍콩') {
          destinationMatches = cruise.destination.name.includes('홍콩') || cruise.route.includes('홍콩');
        } else if (searchTerm === '발리') {
          destinationMatches = cruise.destination.name.includes('발리') || cruise.route.includes('발리');
        } else if (searchTerm === '일본') {
          destinationMatches = cruise.destination.name.includes('일본') || cruise.route.includes('일본');
        } else if (searchTerm === '베니스') {
          destinationMatches = cruise.destination.name.includes('베니스') || cruise.route.includes('베니스');
        } else if (searchTerm === '바르셀로나') {
          destinationMatches = cruise.destination.name.includes('바르셀로나') || cruise.route.includes('바르셀로나');
        } else if (searchTerm === '그리스') {
          destinationMatches = cruise.destination.name.includes('그리스') || cruise.route.includes('그리스');
        } else if (searchTerm === '이탈리아') {
          destinationMatches = cruise.destination.name.includes('이탈리아') || cruise.route.includes('이탈리아');
        }
        // 일정 관련 키워드
        else if (searchTerm.includes('7일')) {
          destinationMatches = cruise.duration.toString().includes('7');
        } else if (searchTerm.includes('10일')) {
          destinationMatches = cruise.duration.toString().includes('10');
        } else if (searchTerm.includes('14일')) {
          destinationMatches = cruise.duration.toString().includes('14');
        }
        // 크루즈 라인 이름이나 크루즈 이름에 포함된 경우
        else {
          destinationMatches = 
            cruise.route.toLowerCase().includes(searchTerm) ||
            cruise.destination.name.toLowerCase().includes(searchTerm) ||
            cruise.destination.region.toLowerCase().includes(searchTerm) ||
            cruise.cruiseLine.name.toLowerCase().includes(searchTerm) ||
            cruise.name.toLowerCase().includes(searchTerm);
        }
        
        if (!destinationMatches) return false;
      }

      // Apply filters
      if (filters.priceRange.length > 0) {
        const price = parseFloat(cruise.price);
        const matchesPrice = filters.priceRange.some(range => {
          const [min, max] = range.split('-').map(Number);
          return price >= min && price <= max;
        });
        if (!matchesPrice) return false;
      }

      if (filters.duration.length > 0) {
        const matchesDuration = filters.duration.some(range => {
          const [min, max] = range.split('-').map(Number);
          return cruise.duration >= min && cruise.duration <= max;
        });
        if (!matchesDuration) return false;
      }

      if (filters.cruiseLines.length > 0) {
        if (!filters.cruiseLines.includes(cruise.cruiseLineId)) return false;
      }

      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price_asc":
          return parseFloat(a.price) - parseFloat(b.price);
        case "price_desc":
          return parseFloat(b.price) - parseFloat(a.price);
        case "rating":
          return parseFloat(b.rating || "0") - parseFloat(a.rating || "0");
        default:
          return b.isPopular ? 1 : -1;
      }
    });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative ocean-gradient text-white">
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              완벽한 크루즈 여행을<br/>찾아보세요
            </h2>
            <p className="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto">
              전 세계 크루즈선사의 상품을 한 곳에서 비교하고 최적의 가격으로 예약하세요
            </p>
          </div>
          
          <SearchForm onSearch={handleSearch} />
        </div>
      </section>

      {/* Quick Filters - moved from search form */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">인기 검색</h4>
          <div className="flex flex-wrap gap-2">
            {[
              "지중해",
              "아시아", 
              "카리브해",
              "북유럽",
              "알래스카"
            ].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearchData(prev => ({ ...prev, destination: tag }));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
              >
                {tag} 크루즈
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Where do you want to cruise? */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-6">어디로 크루즈 여행을 떠나고 싶으신가요?</h2>
        </div>
      </section>

      {/* Horizontal Filters */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Price Range */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3">가격대</h4>
              <div className="flex flex-wrap gap-2">
                {PRICE_RANGES.map((range) => (
                  <label key={range.value} className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={filters.priceRange.includes(range.value)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const newValues = checked 
                          ? [...filters.priceRange, range.value]
                          : filters.priceRange.filter(v => v !== range.value);
                        setFilters({ ...filters, priceRange: newValues });
                      }}
                    />
                    <span className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      filters.priceRange.includes(range.value)
                        ? 'bg-blue-100 border-blue-300 text-blue-800'
                        : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                    }`}>
                      {range.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3">여행 기간</h4>
              <div className="flex flex-wrap gap-2">
                {DURATION_OPTIONS.map((duration) => (
                  <label key={duration.value} className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={filters.duration.includes(duration.value)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const newValues = checked 
                          ? [...filters.duration, duration.value]
                          : filters.duration.filter(v => v !== duration.value);
                        setFilters({ ...filters, duration: newValues });
                      }}
                    />
                    <span className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      filters.duration.includes(duration.value)
                        ? 'bg-blue-100 border-blue-300 text-blue-800'
                        : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                    }`}>
                      {duration.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Cruise Lines */}
            <div>
              <h4 className="font-medium text-gray-700 mb-3">크루즈 선사</h4>
              <div className="flex flex-wrap gap-2">
                {cruiseLines.slice(0, 4).map((cruiseLine) => (
                  <label key={cruiseLine.id} className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={filters.cruiseLines.includes(cruiseLine.id)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        const newValues = checked 
                          ? [...filters.cruiseLines, cruiseLine.id]
                          : filters.cruiseLines.filter(v => v !== cruiseLine.id);
                        setFilters({ ...filters, cruiseLines: newValues });
                      }}
                    />
                    <span className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      filters.cruiseLines.includes(cruiseLine.id)
                        ? 'bg-blue-100 border-blue-300 text-blue-800'
                        : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                    }`}>
                      {cruiseLine.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Results */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          {/* Results Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                검색 결과 <span className="text-lg font-normal text-gray-600">({filteredAndSortedCruises.length}개)</span>
              </h2>
              {searchData && (
                <p className="text-gray-600 mt-1">
                  {searchData.destination && `${searchData.destination} 크루즈`}
                  {searchData.passengers && ` • ${searchData.passengers}명`}
                </p>
              )}
            </div>
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              <span className="text-sm text-gray-600">정렬:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Cruise Cards */}
          <div className="space-y-6">
              {cruisesLoading ? (
                // Loading skeletons
                [...Array(3)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="md:flex">  
                      <div className="md:w-1/3">
                        <Skeleton className="w-full h-48 md:h-full" />
                      </div>
                      <div className="md:w-2/3 p-6">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-1/2 mb-4" />
                        <div className="grid grid-cols-4 gap-4 mb-4">
                          {[...Array(4)].map((_, j) => (
                            <Skeleton key={j} className="h-16" />
                          ))}
                        </div>
                        <div className="flex justify-between items-center">
                          <Skeleton className="h-8 w-32" />
                          <Skeleton className="h-10 w-24" />
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : filteredAndSortedCruises.length > 0 ? (
                filteredAndSortedCruises.map((cruise) => (
                  <CruiseCard
                    key={cruise.id}
                    cruise={cruise}
                    onViewDetails={handleViewDetails}
                    onAddToCompare={handleAddToCompare}
                  />
                ))
              ) : (
                <Card>
                  <CardContent className="py-8 text-center">
                    <p className="text-gray-500">검색 조건에 맞는 크루즈가 없습니다.</p>
                  </CardContent>
                </Card>
              )}
          </div>


        </div>
      </section>

      {/* Comparison Section */}
      {showComparison && comparisonCruises.length > 0 && (
        <section className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">선택된 크루즈 비교</h2>
              <Button 
                variant="outline"
                onClick={() => {
                  setComparisonCruises([]);
                  setShowComparison(false);
                }}
              >
                비교 목록 초기화
              </Button>
            </div>
            <ComparisonTable 
              cruises={comparisonCruises} 
              onBook={handleBooking}
            />
          </div>
        </section>
      )}

      {/* Popular Destinations */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">인기 여행지</h2>
            <p className="text-gray-600 text-lg">가장 많이 선택받는 크루즈 여행지를 확인해보세요</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((destination) => (
              <Card 
                key={destination.id} 
                className="overflow-hidden hover:shadow-xl transition-shadow duration-300 group cursor-pointer"
                onClick={() => {
                  setSearchData({
                    departurePort: "",
                    destination: destination.name,
                    departureDate: "",
                    passengers: 2,
                  });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="w-full h-48 bg-gradient-to-br from-ocean-200 to-ocean-400 flex flex-col items-center justify-center text-white relative overflow-hidden">
                  {(() => {
                    // 각 지역별 대표 크루즈 찾기
                    const representativeCruise = cruises.find(cruise => 
                      cruise.destination.name === destination.name || 
                      cruise.destination.region === destination.region
                    );
                    
                    const getRegionalEmoji = (destName: string) => {
                      const cruiseImages: { [key: string]: string } = {
                        '지중해': '🏛️',
                        '카리브해': '🏝️', 
                        '북유럽': '🏰',
                        '알래스카': '🏔️',
                        '동남아시아': '🏯',
                        '아시아': '🏮',
                        '노르웨이': '⛰️',
                        '발리': '🌺'
                      };
                      return cruiseImages[destName] || cruiseImages[destination.region] || '🚢';
                    };

                    const getDurationInfo = (destName: string) => {
                      const durationMap: { [key: string]: string } = {
                        '지중해': '7-14일',
                        '카리브해': '7-10일', 
                        '북유럽': '10-14일',
                        '알래스카': '7-10일',
                        '동남아시아': '7-12일',
                        '아시아': '6-10일',
                        '노르웨이': '7-14일',
                        '발리': '7-10일'
                      };
                      return durationMap[destName] || durationMap[destination.region] || '7-10일';
                    };

                    return (
                      <>
                        {/* 배경 크루즈선 SVG */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-20">
                          <svg
                            width="120"
                            height="80"
                            viewBox="0 0 120 80"
                            className="text-white"
                            fill="currentColor"
                          >
                            {/* 크루즈선 몸체 */}
                            <path d="M10 50 L110 50 L110 65 L10 65 Z" />
                            {/* 크루즈선 윗층 */}
                            <path d="M15 35 L105 35 L105 50 L15 50 Z" />
                            {/* 크루즈선 최상층 */}
                            <path d="M20 20 L100 20 L100 35 L20 35 Z" />
                            {/* 굴뚝들 */}
                            <rect x="35" y="8" width="6" height="12" />
                            <rect x="50" y="8" width="6" height="12" />
                            <rect x="65" y="8" width="6" height="12" />
                            {/* 파도 */}
                            <path d="M0 65 Q15 72 30 65 T60 65 T90 65 T120 65 L120 78 L0 78 Z" opacity="0.8" />
                          </svg>
                        </div>
                        
                        {/* 메인 콘텐츠 */}
                        <div className="relative z-10 text-center">
                          {/* 지역 아이콘 배지 */}
                          <div className="bg-white bg-opacity-20 rounded-full w-16 h-16 flex items-center justify-center text-2xl mb-3 mx-auto">
                            {getRegionalEmoji(destination.name)}
                          </div>
                          
                          {/* 대표 선사 정보 */}
                          {representativeCruise && (
                            <div className="text-center">
                              <p className="text-xs opacity-80 mb-1">대표 선사</p>
                              <p className="text-sm font-bold">{representativeCruise.cruiseLine.name}</p>
                              <div className="flex items-center justify-center space-x-2 mt-2">
                                <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">
                                  {getDurationInfo(destination.name)}
                                </span>
                                <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">
                                  {representativeCruise.platform}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 호버 효과 */}
                        <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                      </>
                    );
                  })()}
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{destination.name}</h3>
                  <p className="text-gray-600 text-sm mb-4">{destination.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="ocean-text font-medium">
                      {destination.cruiseCount || cruises.filter(c => 
                        c.destination.name === destination.name || 
                        c.destination.region === destination.region
                      ).length}개 크루즈
                    </span>
                    <span className="text-sm text-gray-500">
                      {(() => {
                        const representativeCruise = cruises.find(cruise => 
                          cruise.destination.name === destination.name || 
                          cruise.destination.region === destination.region
                        );
                        return destination.startPrice ? 
                          `₩${parseInt(destination.startPrice).toLocaleString()}부터` : 
                          representativeCruise ? 
                            `₩${parseInt(representativeCruise.price).toLocaleString()}부터` : 
                            '가격 문의';
                      })()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal 
        cruise={bookingCruise}
        isOpen={!!bookingCruise}
        onClose={() => setBookingCruise(null)}
      />
    </div>
  );
}
