import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { SearchForm } from "@/components/search-form";
import { CruiseCard } from "@/components/cruise-card";
import { ComparisonTable } from "@/components/comparison-table";
import { BookingModal } from "@/components/booking-modal";
import { SocialLoginButtons } from "@/components/social-login-buttons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { SearchFormData, FilterState } from "@/lib/types";
import type { CruiseWithDetails, Destination, CruiseLine } from "@shared/schema";
import { SORT_OPTIONS, PRICE_RANGES, DURATION_OPTIONS } from "@/lib/types";
import { Anchor, MapPin, Calendar, Users, Star, Heart, Menu, User } from "lucide-react";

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

  const handleSearch = (data: SearchFormData) => {
    setSearchData(data);
  };

  const handleDestinationClick = (destination: Destination) => {
    setSearchData({
      departurePort: "",
      destination: destination.name,
      departureDate: "",
      passengers: 2,
    });
    
    setFilters({
      priceRange: [],
      duration: [],
      cruiseLines: [],
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-3">
              <Anchor className="w-8 h-8" />
              <h1 className="text-3xl font-bold">크루즈마켓</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="bg-white text-blue-600 hover:bg-blue-50">
                    <User className="w-4 h-4 mr-2" />
                    로그인
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-center text-xl font-bold">
                      크루즈마켓에 오신 것을 환영합니다
                    </DialogTitle>
                  </DialogHeader>
                  <div className="px-6 pb-6">
                    <SocialLoginButtons />
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" onClick={() => setLocation('/admin/login')} className="bg-white text-blue-600 hover:bg-blue-50">
                관리자
              </Button>
            </div>
          </div>
          
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold mb-6">
              꿈의 크루즈 여행을 찾아보세요
            </h2>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              전 세계 최고의 크루즈선과 목적지를 비교하고 예약하세요. 
              완벽한 바다 여행이 여러분을 기다립니다.
            </p>
            
            {/* Search Form */}
            <div className="max-w-4xl mx-auto">
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-6">
                <SearchForm onSearch={handleSearch} />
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

      {/* Popular Cruises */}
      {popularCruises.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h3 className="text-3xl font-bold text-center mb-12">인기 크루즈</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {popularCruises.map((cruise) => (
                <Card 
                  key={cruise.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow group"
                  onClick={() => {
                    setShowLoginDialog(true);
                    toast({
                      title: "로그인이 필요합니다",
                      description: "크루즈 상세 정보를 보려면 먼저 로그인해 주세요.",
                    });
                  }}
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
                    <h4 className="font-semibold text-sm mb-2 line-clamp-1">{cruise.name}</h4>
                    <div className="text-xs text-gray-500 mb-2 flex items-start">
                      <MapPin className="w-3 h-3 mr-1 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2 leading-tight">{cruise.route}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-400">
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
          </div>
        </section>
      )}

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
    </div>
  );
}