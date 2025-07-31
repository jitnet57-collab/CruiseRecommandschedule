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
              backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.1)), url("data:image/svg+xml,${encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
                  <defs>
                    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#87CEEB"/>
                      <stop offset="100%" stop-color="#4682B4"/>
                    </linearGradient>
                    <linearGradient id="sea" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="#4682B4"/>
                      <stop offset="100%" stop-color="#191970"/>
                    </linearGradient>
                  </defs>
                  
                  <!-- Sky -->
                  <rect width="800" height="300" fill="url(#sky)"/>
                  
                  <!-- Sea -->
                  <rect y="300" width="800" height="300" fill="url(#sea)"/>
                  
                  <!-- Clouds -->
                  <ellipse cx="150" cy="80" rx="30" ry="15" fill="white" opacity="0.8"/>
                  <ellipse cx="170" cy="75" rx="25" ry="12" fill="white" opacity="0.8"/>
                  <ellipse cx="650" cy="100" rx="40" ry="20" fill="white" opacity="0.7"/>
                  
                  <!-- Cruise Ship -->
                  <g transform="translate(200, 200)">
                    <!-- Hull -->
                    <ellipse cx="200" cy="120" rx="180" ry="30" fill="#FFFFFF"/>
                    <rect x="50" y="90" width="300" height="30" rx="15" fill="#F0F8FF"/>
                    
                    <!-- Ship levels -->
                    <rect x="80" y="60" width="240" height="30" rx="10" fill="#E6F3FF"/>
                    <rect x="100" y="30" width="200" height="30" rx="8" fill="#DDEEFF"/>
                    <rect x="120" y="0" width="160" height="30" rx="6" fill="#CCE5FF"/>
                    <rect x="140" y="-25" width="120" height="25" rx="4" fill="#BBDDFF"/>
                    
                    <!-- Windows -->
                    ${Array.from({length: 20}, (_, i) => `<rect x="${70 + i * 12}" y="95" width="8" height="8" rx="1" fill="#4169E1" opacity="0.8"/>`).join('')}
                    ${Array.from({length: 16}, (_, i) => `<rect x="${90 + i * 12}" y="65" width="6" height="6" rx="1" fill="#4169E1" opacity="0.7"/>`).join('')}
                    ${Array.from({length: 12}, (_, i) => `<rect x="${110 + i * 12}" y="35" width="6" height="6" rx="1" fill="#4169E1" opacity="0.6"/>`).join('')}
                    
                    <!-- Bridge -->
                    <rect x="180" y="-35" width="40" height="15" rx="3" fill="#ADD8E6"/>
                    
                    <!-- Funnels -->
                    <rect x="160" y="-50" width="12" height="25" rx="2" fill="#FF6347"/>
                    <rect x="190" y="-50" width="12" height="25" rx="2" fill="#FF6347"/>
                    <rect x="220" y="-50" width="12" height="25" rx="2" fill="#FF6347"/>
                    
                    <!-- Smoke -->
                    <circle cx="166" cy="-55" r="4" fill="#F5F5F5" opacity="0.8"/>
                    <circle cx="164" cy="-65" r="3" fill="#F5F5F5" opacity="0.6"/>
                    <circle cx="196" cy="-55" r="4" fill="#F5F5F5" opacity="0.8"/>
                    <circle cx="226" cy="-55" r="4" fill="#F5F5F5" opacity="0.8"/>
                    
                    <!-- Deck details -->
                    <rect x="120" y="75" width="160" height="4" fill="#8FBC8F"/>
                    <circle cx="150" cy="77" r="8" fill="#FFD700" opacity="0.7"/>
                    <circle cx="250" cy="77" r="8" fill="#FFD700" opacity="0.7"/>
                  </g>
                  
                  <!-- Wake -->
                  <path d="M 50 400 Q 100 380 150 400 Q 200 420 250 400 Q 300 380 350 400" 
                        stroke="white" stroke-width="2" fill="none" opacity="0.6"/>
                  <path d="M 450 420 Q 500 400 550 420 Q 600 440 650 420 Q 700 400 750 420" 
                        stroke="white" stroke-width="2" fill="none" opacity="0.6"/>
                  
                  <!-- Water reflections -->
                  <ellipse cx="400" cy="450" rx="150" ry="20" fill="white" opacity="0.1"/>
                </svg>
              `)}")`,
            }}
          >
            {/* 크루즈선 타입별 배지 */}
            <div className="absolute top-4 right-4">
              <div className="bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs font-medium">
                {cruise.cruiseLine.name}
              </div>
            </div>
            
            {/* 하단 정보 오버레이 */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
              <div className="text-white">
                <p className="text-sm font-medium">{cruise.name}</p>
                <p className="text-xs opacity-80">{cruise.duration}일 {cruise.duration - 1}박</p>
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
                  크루즈 판매 회사: {cruise.platform || "크루즈마켓"}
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
