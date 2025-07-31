import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Calendar, Users, Bed, Utensils, Star, ExternalLink } from "lucide-react";
import type { CruiseWithDetails } from "@shared/schema";

interface CruiseCardProps {
  cruise: CruiseWithDetails;
  onViewDetails: (id: string) => void;
  onAddToCompare?: (id: string) => void;
}

export function CruiseCard({ cruise, onViewDetails, onAddToCompare }: CruiseCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);

  const formatPrice = (price: string) => {
    return `₩${parseInt(price).toLocaleString()}`;
  };

  const getDiscountBadge = () => {
    if (cruise.discount && cruise.discount > 0) {
      return <Badge className="bg-green-100 text-green-800">{cruise.discount}% 할인</Badge>;
    }
    if (cruise.isPopular) {
      return <Badge className="bg-purple-100 text-purple-800">베스트</Badge>;
    }
    return <Badge className="bg-blue-100 text-blue-800">조기예약</Badge>;
  };

  const renderStars = (rating: string) => {
    const ratingNum = parseFloat(rating);
    const fullStars = Math.floor(ratingNum);
    const hasHalfStar = ratingNum % 1 !== 0;
    
    return (
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={12}
            className={i < fullStars ? "fill-current" : ""}
          />
        ))}
      </div>
    );
  };

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="md:flex">
        <div className="md:w-1/3">
          <div 
            className="w-full h-48 md:h-full relative overflow-hidden bg-cover bg-center"
            style={{
              backgroundImage: `linear-gradient(rgba(0,0,0,0.2), rgba(0,0,0,0.4)), url("data:image/svg+xml,${encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600">
                  <defs>
                    <linearGradient id="oceanGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#87CEEB"/>
                      <stop offset="40%" stop-color="#4682B4"/>
                      <stop offset="100%" stop-color="#1E3A8A"/>
                    </linearGradient>
                    <linearGradient id="shipGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#FFFFFF"/>
                      <stop offset="70%" stop-color="#F8FAFC"/>
                      <stop offset="100%" stop-color="#E2E8F0"/>
                    </linearGradient>
                    <linearGradient id="deckGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#E6F3FF"/>
                      <stop offset="100%" stop-color="#BFDBFE"/>
                    </linearGradient>
                  </defs>
                  
                  <!-- Ocean background -->
                  <rect width="1000" height="600" fill="url(#oceanGradient)"/>
                  
                  <!-- Clouds -->
                  <ellipse cx="200" cy="80" rx="60" ry="25" fill="white" opacity="0.9"/>
                  <ellipse cx="250" cy="70" rx="40" ry="18" fill="white" opacity="0.8"/>
                  <ellipse cx="700" cy="100" rx="80" ry="30" fill="white" opacity="0.85"/>
                  <ellipse cx="780" cy="90" rx="50" ry="20" fill="white" opacity="0.7"/>
                  
                  <!-- Modern Cruise Ship (similar to Spectrum of the Seas style) -->
                  <g transform="translate(150, 250)">
                    <!-- Main Hull -->
                    <path d="M 50 100 Q 50 80 80 80 L 620 80 Q 650 80 650 100 L 650 140 Q 650 160 620 160 L 80 160 Q 50 160 50 140 Z" fill="url(#shipGradient)" stroke="#CBD5E1" stroke-width="2"/>
                    
                    <!-- Ship superstructure levels -->
                    <!-- Deck 1 -->
                    <rect x="100" y="50" width="500" height="30" rx="10" fill="url(#deckGradient)" stroke="#94A3B8" stroke-width="1"/>
                    <!-- Deck 2 -->
                    <rect x="130" y="20" width="440" height="30" rx="8" fill="url(#deckGradient)" stroke="#94A3B8" stroke-width="1"/>
                    <!-- Deck 3 -->
                    <rect x="160" y="-10" width="380" height="30" rx="6" fill="url(#deckGradient)" stroke="#94A3B8" stroke-width="1"/>
                    <!-- Upper deck -->
                    <rect x="200" y="-35" width="300" height="25" rx="4" fill="url(#deckGradient)" stroke="#94A3B8" stroke-width="1"/>
                    <!-- Bridge -->
                    <rect x="280" y="-55" width="140" height="20" rx="3" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
                    
                    <!-- Iconic funnel (Royal Caribbean style) -->
                    <rect x="320" y="-85" width="20" height="35" rx="3" fill="#DC2626"/>
                    <rect x="350" y="-85" width="20" height="35" rx="3" fill="#DC2626"/>
                    <circle cx="330" cy="-50" r="8" fill="#FBBF24" opacity="0.9"/>
                    <circle cx="360" cy="-50" r="8" fill="#FBBF24" opacity="0.9"/>
                    
                    <!-- Observation deck features -->
                    <rect x="200" y="-45" width="300" height="3" fill="#059669"/>
                    <rect x="180" y="45" width="340" height="3" fill="#059669"/>
                    
                    <!-- Windows pattern (realistic cruise ship windows) -->
                    ${Array.from({length: 35}, (_, i) => `<rect x="${80 + i * 15}" y="85" width="10" height="8" rx="1" fill="#1E40AF" opacity="0.8"/>`).join('')}
                    ${Array.from({length: 30}, (_, i) => `<rect x="${110 + i * 15}" y="55" width="8" height="6" rx="1" fill="#1E40AF" opacity="0.7"/>`).join('')}
                    ${Array.from({length: 25}, (_, i) => `<rect x="${140 + i * 15}" y="25" width="8" height="6" rx="1" fill="#1E40AF" opacity="0.6"/>`).join('')}
                    ${Array.from({length: 20}, (_, i) => `<rect x="${170 + i * 15}" y="-5" width="6" height="5" rx="1" fill="#1E40AF" opacity="0.5"/>`).join('')}
                    
                    <!-- Deck features and details -->
                    <circle cx="200" cy="65" r="12" fill="#22D3EE" opacity="0.7"/>
                    <circle cx="500" cy="65" r="12" fill="#22D3EE" opacity="0.7"/>
                    <rect x="320" y="60" width="60" height="10" rx="2" fill="#10B981"/>
                    
                    <!-- Waterline -->
                    <line x1="50" y1="160" x2="650" y2="160" stroke="#0891B2" stroke-width="3"/>
                    
                    <!-- Ship name on hull -->
                    <rect x="250" y="120" width="200" height="15" rx="2" fill="rgba(255,255,255,0.9)"/>
                  </g>
                  
                  <!-- Water wake effects -->
                  <path d="M 100 450 Q 150 430 200 450 Q 250 470 300 450 Q 350 430 400 450" 
                        stroke="white" stroke-width="3" fill="none" opacity="0.8"/>
                  <path d="M 500 460 Q 550 440 600 460 Q 650 480 700 460 Q 750 440 800 460" 
                        stroke="white" stroke-width="3" fill="none" opacity="0.8"/>
                  
                  <!-- Water splashes -->
                  <circle cx="120" cy="420" r="8" fill="white" opacity="0.6"/>
                  <circle cx="130" cy="430" r="5" fill="white" opacity="0.5"/>
                  <circle cx="780" cy="425" r="6" fill="white" opacity="0.6"/>
                  <circle cx="790" cy="435" r="4" fill="white" opacity="0.4"/>
                  
                  <!-- Distant horizon line -->
                  <line x1="0" y1="250" x2="1000" y2="250" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
                </svg>
              `)}")`,
            }}
          >
            {/* 크루즈선 브랜드 로고 영역 */}
            <div className="absolute top-3 left-3">
              <div className="bg-white bg-opacity-90 text-blue-900 px-2 py-1 rounded text-xs font-bold">
                {cruise.cruiseLine.name}
              </div>
            </div>
            
            {/* 판매사 정보 */}
            <div className="absolute top-3 right-3">
              <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
                {cruise.platform || "크루즈마켓"}
              </div>
            </div>
            
            {/* 하단 크루즈 정보 오버레이 */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-4">
              <div className="text-white">
                <p className="text-sm font-bold mb-1">{cruise.name}</p>
                <p className="text-xs opacity-90 mb-1">{cruise.route}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xs opacity-80">{cruise.duration}일 {cruise.duration - 1}박</span>
                  <span className="text-xs opacity-80">{cruise.departurePort} 출발</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="md:w-2/3 p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{cruise.name}</h3>
              <p className="ocean-text font-medium mb-1">{cruise.cruiseLine.name}</p>
              <p className="text-gray-600 text-sm mb-1">{cruise.route}</p>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-xs">
                  판매사 : {cruise.platform || "크루즈마켓"}
                </Badge>
                {cruise.bookingUrl && (
                  <ExternalLink className="h-3 w-3 text-gray-400" />
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center mb-1">
                {renderStars(cruise.rating)}
                <span className="text-sm text-gray-600 ml-1">{cruise.rating}</span>
              </div>
              <p className="text-xs text-gray-500">{(cruise.reviewCount || 0).toLocaleString()} 리뷰</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <Calendar className="ocean-text mb-1 mx-auto" size={16} />
              <p className="text-xs text-gray-600">기간</p>
              <p className="text-sm font-medium">{cruise.duration}일 {cruise.duration - 1}박</p>
            </div>
            <div className="text-center">
              <Users className="ocean-text mb-1 mx-auto" size={16} />
              <p className="text-xs text-gray-600">승객</p>
              <p className="text-sm font-medium">{cruise.capacity.toLocaleString()}명</p>
            </div>
            <div className="text-center">
              <Bed className="ocean-text mb-1 mx-auto" size={16} />
              <p className="text-xs text-gray-600">객실</p>
              <p className="text-sm font-medium">{cruise.cabinType}</p>
            </div>
            <div className="text-center">
              <Utensils className="ocean-text mb-1 mx-auto" size={16} />
              <p className="text-xs text-gray-600">식사</p>
              <p className="text-sm font-medium">무제한</p>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div>
                <span className="text-2xl font-bold text-gray-900">{formatPrice(cruise.price)}</span>
                <span className="text-sm text-gray-500">/ 1인</span>
              </div>
              <div className="text-sm">
                {getDiscountBadge()}
              </div>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="ghost"
                size="icon"
                className={isWishlisted ? "text-red-500 hover:text-red-600" : "text-gray-400 hover:text-red-500"}
                onClick={() => setIsWishlisted(!isWishlisted)}
              >
                <Heart className={isWishlisted ? "fill-current" : ""} size={20} />
              </Button>
              {onAddToCompare && (
                <Button 
                  variant="outline"
                  onClick={() => onAddToCompare(cruise.id)}
                >
                  비교하기
                </Button>
              )}
              <Button 
                className="ocean-bg ocean-bg-hover text-white"
                onClick={() => onViewDetails(cruise.id)}
              >
                상세보기
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
