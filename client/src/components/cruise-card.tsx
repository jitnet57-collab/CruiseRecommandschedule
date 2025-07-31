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
          <div className="w-full h-48 md:h-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center relative overflow-hidden">
            {/* 크루즈선 실사 이미지 SVG */}
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 300 200"
              className="absolute inset-0"
              preserveAspectRatio="xMidYMid slice"
            >
              {/* 바다 배경 */}
              <defs>
                <linearGradient id="seaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6"/>
                  <stop offset="50%" stopColor="#1E40AF"/>
                  <stop offset="100%" stopColor="#1E3A8A"/>
                </linearGradient>
                <pattern id="waves" x="0" y="0" width="40" height="10" patternUnits="userSpaceOnUse">
                  <path d="M0,5 Q10,0 20,5 T40,5" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none"/>
                </pattern>
              </defs>
              
              {/* 바다 */}
              <rect width="100%" height="100%" fill="url(#seaGradient)"/>
              <rect width="100%" height="100%" fill="url(#waves)" opacity="0.3"/>
              
              {/* 크루즈선 본체 */}
              <g transform="translate(50,80)">
                {/* 선체 */}
                <ellipse cx="100" cy="40" rx="120" ry="25" fill="#FFFFFF"/>
                <rect x="20" y="15" width="160" height="25" rx="12" fill="#F8FAFC"/>
                
                {/* 상부 구조물 */}
                <rect x="40" y="-5" width="120" height="20" rx="8" fill="#E2E8F0"/>
                <rect x="60" y="-20" width="80" height="15" rx="6" fill="#CBD5E1"/>
                <rect x="80" y="-30" width="40" height="10" rx="4" fill="#94A3B8"/>
                
                {/* 객실 창문들 */}
                {[...Array(12)].map((_, i) => (
                  <rect key={i} x={30 + i * 12} y="20" width="8" height="6" rx="1" fill="#3B82F6" opacity="0.8"/>
                ))}
                {[...Array(8)].map((_, i) => (
                  <rect key={i} x={50 + i * 12} y="5" width="6" height="4" rx="1" fill="#1E40AF" opacity="0.6"/>
                ))}
                
                {/* 굴뚝 */}
                <rect x="90" y="-40" width="8" height="15" rx="2" fill="#EF4444"/>
                <rect x="110" y="-40" width="8" height="15" rx="2" fill="#EF4444"/>
                
                {/* 연기 */}
                <circle cx="94" cy="-45" r="3" fill="#F3F4F6" opacity="0.7"/>
                <circle cx="96" cy="-50" r="2" fill="#F3F4F6" opacity="0.5"/>
                <circle cx="114" cy="-45" r="3" fill="#F3F4F6" opacity="0.7"/>
                <circle cx="116" cy="-50" r="2" fill="#F3F4F6" opacity="0.5"/>
              </g>
              
              {/* 물보라 효과 */}
              <g opacity="0.4">
                <circle cx="50" cy="130" r="2" fill="#FFFFFF"/>
                <circle cx="55" cy="135" r="1.5" fill="#FFFFFF"/>
                <circle cx="250" cy="130" r="2" fill="#FFFFFF"/>
                <circle cx="245" cy="135" r="1.5" fill="#FFFFFF"/>
              </g>
            </svg>
            
            {/* 오버레이 텍스트 */}
            <div className="absolute bottom-4 left-4 text-white z-10">
              <p className="text-xs font-medium opacity-90">{cruise.cruiseLine.name}</p>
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
                  판매사: {cruise.platform || "크루즈마켓"}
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
