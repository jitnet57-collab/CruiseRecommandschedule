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
import { Anchor, MapPin, Calendar, Users, Star, Heart, Menu, User, Ship, Compass } from "lucide-react";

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
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white overflow-hidden">
        {/* Primary Background: Icon of the Seas */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-99"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=1920&h=1080&fit=crop&crop=center')`
          }}
        ></div>
        
        {/* Secondary Background: Royal Caribbean Cruise Ship */}
        <div 
          className="absolute right-0 top-0 w-3/5 h-full bg-cover bg-center bg-no-repeat opacity-90 mix-blend-overlay hidden lg:block"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&h=800&fit=crop&crop=center')`
          }}
        ></div>
        
        {/* Layered Gradient Overlays for Better Text Contrast and Visual Blending */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/30 via-blue-900/10 to-indigo-900/40"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-cyan-900/10 to-blue-900/20"></div>
        
        {/* Enhanced Animated Wave Effect */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-24 md:h-40" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <defs>
              <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(14,165,233,0.3)" />
                <stop offset="50%" stopColor="rgba(59,130,246,0.2)" />
                <stop offset="100%" stopColor="rgba(99,102,241,0.15)" />
              </linearGradient>
              <linearGradient id="waveGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(6,182,212,0.25)" />
                <stop offset="100%" stopColor="rgba(59,130,246,0.1)" />
              </linearGradient>
            </defs>
            <path
              d="M0,60 C300,120 600,0 900,60 C1050,90 1150,30 1200,60 L1200,120 L0,120 Z"
              fill="url(#waveGradient1)"
              className="animate-pulse"
            />
            <path
              d="M0,80 C300,140 600,20 900,80 C1050,110 1150,50 1200,80 L1200,120 L0,120 Z"
              fill="url(#waveGradient2)"
              className="animate-pulse"
              style={{ animationDelay: '1.5s' }}
            />
            <path
              d="M0,100 C300,160 600,40 900,100 C1050,130 1150,70 1200,100 L1200,120 L0,120 Z"
              fill="rgba(34,211,238,0.08)"
              className="animate-pulse"
              style={{ animationDelay: '3s' }}
            />
          </svg>
        </div>
        
        {/* Floating Maritime Icons with Glow Effects */}
        <div className="absolute top-20 right-20 opacity-15 animate-bounce hidden xl:block">
          <div className="relative">
            <Ship className="w-16 h-16 text-cyan-300 drop-shadow-2xl" />
            <div className="absolute inset-0 bg-cyan-300/30 blur-xl rounded-full animate-pulse"></div>
          </div>
        </div>
        <div className="absolute top-40 left-20 opacity-15 animate-pulse hidden xl:block">
          <div className="relative">
            <Anchor className="w-12 h-12 text-blue-300 drop-shadow-xl" />
            <div className="absolute inset-0 bg-blue-300/20 blur-lg rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>
        </div>
        <div className="absolute bottom-40 right-32 opacity-10 animate-bounce hidden xl:block" style={{ animationDelay: '2s' }}>
          <div className="relative">
            <Compass className="w-10 h-10 text-teal-300 drop-shadow-lg" />
            <div className="absolute inset-0 bg-teal-300/20 blur-md rounded-full animate-pulse" style={{ animationDelay: '2.5s' }}></div>
          </div>
        </div>

        <div className="container mx-auto px-4 relative z-30">
          <div className="flex justify-between items-center pt-8 mb-16">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Anchor className="w-8 h-8 text-cyan-300 drop-shadow-lg" />
                <div className="absolute inset-0 bg-cyan-300/20 blur-xl rounded-full"></div>
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-cyan-200 to-blue-200 bg-clip-text text-transparent drop-shadow-lg">크루즈마켓</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="bg-white/10 backdrop-blur-lg border-white/30 text-white hover:bg-white/20 shadow-xl">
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
              
              <Button variant="outline" onClick={() => setLocation('/admin/login')} className="bg-white/10 backdrop-blur-lg border-white/30 text-white hover:bg-white/20 shadow-xl">
                관리자
              </Button>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="text-center py-20 md:py-32 relative">
            <div className="mb-8">
              <h2 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-white via-cyan-100 to-blue-200 bg-clip-text text-transparent leading-tight drop-shadow-2xl">
                바다 위의
                <br />
                <span className="relative">
                  특별한 여행
                  <div className="absolute -inset-6 bg-gradient-to-r from-cyan-400/30 to-blue-500/30 blur-3xl rounded-full animate-pulse"></div>
                </span>
              </h2>
              <div className="flex justify-center items-center gap-4 mb-6">
                <div className="w-16 h-1 bg-gradient-to-r from-transparent to-cyan-400 shadow-lg"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 shadow-2xl animate-pulse"></div>
                <div className="w-16 h-1 bg-gradient-to-l from-transparent to-blue-500 shadow-lg"></div>
              </div>
            </div>
            
            <div className="text-xl md:text-3xl mb-12 max-w-4xl mx-auto font-light leading-relaxed">
              세계 최고의 크루즈 선사들과 함께하는
              <br />
              <span className="relative text-transparent bg-gradient-to-r from-cyan-300 via-blue-300 to-teal-300 bg-clip-text font-semibold">
                꿈같은 바다 여행
                <div className="absolute -inset-2 bg-gradient-to-r from-cyan-300/20 to-blue-300/20 blur-lg rounded-lg"></div>
              </span>을 시작하세요
            </div>

            {/* Search Form */}
            <div className="max-w-4xl mx-auto mb-16 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 via-blue-500/25 to-teal-500/30 blur-2xl rounded-3xl animate-pulse"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-white/8 to-cyan-300/15 rounded-2xl"></div>
              <div className="relative bg-slate-900/30 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl p-8">
                <SearchForm onSearch={handleSearch} />
              </div>
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/15 to-blue-500/15 blur-xl rounded-xl group-hover:blur-2xl transition-all duration-300"></div>
                <div className="relative bg-slate-900/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
                  <div className="text-4xl md:text-5xl font-bold text-transparent bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text mb-2">200+</div>
                  <div className="text-lg text-white">크루즈 선사</div>
                </div>
              </div>
              <div className="text-center relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/15 to-teal-500/15 blur-xl rounded-xl group-hover:blur-2xl transition-all duration-300"></div>
                <div className="relative bg-slate-900/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
                  <div className="text-4xl md:text-5xl font-bold text-transparent bg-gradient-to-r from-blue-300 to-teal-400 bg-clip-text mb-2">1000+</div>
                  <div className="text-lg text-white">여행 상품</div>
                </div>
              </div>
              <div className="text-center relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-teal-500/15 to-indigo-500/15 blur-xl rounded-xl group-hover:blur-2xl transition-all duration-300"></div>
                <div className="relative bg-slate-900/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
                  <div className="text-4xl md:text-5xl font-bold text-transparent bg-gradient-to-r from-teal-300 to-indigo-400 bg-clip-text mb-2">100K+</div>
                  <div className="text-lg text-white">만족한 고객</div>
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