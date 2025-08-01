import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingModal } from "@/components/booking-modal";
import { useToast } from "@/hooks/use-toast";
import type { CruiseWithDetails } from "@shared/schema";
import { Anchor, Star, Heart, CalendarCheck, Ship, ArrowLeft, Compass, Users, Calendar, MapPin } from "lucide-react";

interface SearchResultsProps {
  searchDestination?: string;
}

export default function SearchResults() {
  const [, setLocation] = useLocation();
  const [bookingCruise, setBookingCruise] = useState<CruiseWithDetails | null>(null);
  const { toast } = useToast();

  // URL에서 검색 파라미터 가져오기
  const urlParams = new URLSearchParams(window.location.search);
  const searchDestination = urlParams.get('destination') || '';

  // 크루즈 데이터 가져오기
  const { data: allCruises = [], isLoading: cruisesLoading } = useQuery<CruiseWithDetails[]>({
    queryKey: ["/api/cruises"],
    enabled: true,
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const availableCruises = allCruises.filter(cruise => {
    const departureDate = new Date(cruise.departureDate);
    return departureDate >= today;
  });

  // 검색된 크루즈 필터링
  const filteredCruises = availableCruises.filter(cruise => {
    if (!searchDestination) return true;
    
    const destStr = typeof cruise.destination === 'string' ? cruise.destination : '';
    const routeStr = cruise.route || '';
    const nameStr = cruise.name || '';
    
    return destStr.toLowerCase().includes(searchDestination.toLowerCase()) ||
           routeStr.toLowerCase().includes(searchDestination.toLowerCase()) ||
           nameStr.toLowerCase().includes(searchDestination.toLowerCase());
  });

  const formatPrice = (price: string) => {
    return `₩${parseInt(price).toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  useEffect(() => {
    if (searchDestination) {
      toast({
        title: "검색 완료",
        description: `"${searchDestination}" 관련 크루즈 ${filteredCruises.length}개를 찾았습니다.`,
      });
    }
  }, [searchDestination, filteredCruises.length, toast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation('/')}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                돌아가기
              </Button>
              <div className="flex items-center gap-3">
                <Ship className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold">크루즈마켓</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Search Results Header */}
      <section className="py-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Compass className="w-8 h-8" />
              <h2 className="text-3xl font-bold">검색 결과</h2>
            </div>
            <p className="text-xl mb-2">
              "{searchDestination}" 검색 결과
            </p>
            <p className="text-blue-100">
              총 {filteredCruises.length}개의 크루즈를 찾았습니다
            </p>
          </div>
        </div>
      </section>

      {/* Cruise Results */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          {cruisesLoading ? (
            <div className="space-y-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="md:flex">
                    <div className="md:w-1/3">
                      <Skeleton className="w-full h-48 md:h-full" />
                    </div>
                    <div className="md:w-2/3 p-6">
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                      <div className="flex justify-between items-center">
                        <Skeleton className="h-6 w-32" />
                        <Skeleton className="h-10 w-24" />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : filteredCruises.length > 0 ? (
            <div className="space-y-6">
              {filteredCruises.map((cruise) => (
                <Card 
                  key={cruise.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
                  onClick={() => setBookingCruise(cruise)}
                >
                  <div className="md:flex">
                    {/* 크루즈 이미지 */}
                    <div className="md:w-1/3">
                      <div className="h-48 md:h-full bg-gradient-to-br from-blue-400 to-blue-600 relative overflow-hidden">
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
                          <Anchor className="w-12 h-12 text-white" />
                        </div>
                        <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm rounded-full p-2">
                          <Heart className="w-4 h-4 text-white" />
                        </div>
                        <div className="absolute bottom-4 left-4 text-white">
                          <div className="flex items-center gap-1 text-sm bg-black/40 backdrop-blur-sm rounded px-2 py-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span>{cruise.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 크루즈 정보 */}
                    <div className="md:w-2/3 p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors">
                            {cruise.name}
                          </h3>
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {cruise.route || '멋진 크루즈 여행을 경험해보세요'}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="ml-4 bg-blue-50 hover:bg-blue-100 border-blue-200"
                          onClick={(e) => {
                            e.stopPropagation();
                            setBookingCruise(cruise);
                          }}
                        >
                          <CalendarCheck className="w-4 h-4 text-blue-600 mr-2" />
                          예약하기
                        </Button>
                      </div>

                      {/* 크루즈 세부 정보 */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>{typeof cruise.destination === 'string' ? cruise.destination : cruise.route}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{cruise.duration}박 {cruise.duration + 1}일</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>최대 {cruise.capacity}명</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                          출발: {formatDate(cruise.departureDate.toString())} • {cruise.departurePort}
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-blue-600">
                            {formatPrice(cruise.price)}
                          </div>
                          <div className="text-sm text-gray-500">1인 기준</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="flex flex-col items-center gap-4">
                <Ship className="w-16 h-16 text-gray-300" />
                <div>
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    검색 결과가 없습니다
                  </h3>
                  <p className="text-gray-500 mb-4">
                    "{searchDestination}"에 대한 크루즈를 찾을 수 없습니다.
                  </p>
                  <Button 
                    onClick={() => setLocation('/')}
                    variant="outline"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    다른 검색하기
                  </Button>
                </div>
              </div>
            </div>
          )}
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