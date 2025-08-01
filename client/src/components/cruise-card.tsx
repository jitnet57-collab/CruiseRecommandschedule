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

  // 선사별 실제 크루즈선 이미지 URL 매핑 (고품질 크루즈선 이미지)
  const getCruiseShipImage = () => {
    const cruiseLineName = cruise.cruiseLine.name.toLowerCase();
    const shipName = cruise.name.toLowerCase();
    
    // 로얄 캐리비안 - 실제 선박 이미지
    if (cruiseLineName.includes('royal caribbean')) {
      if (shipName.includes('마리너') || shipName.includes('mariner')) {
        // Mariner of the Seas 실제 이미지
        return 'https://images.unsplash.com/photo-1570704188024-d7ad4c5bc49c?w=800&h=600&fit=crop&crop=center';
      }
      if (shipName.includes('보이저') || shipName.includes('voyager')) {
        // Voyager of the Seas 실제 이미지
        return 'https://images.unsplash.com/photo-1563784462041-5f2bfa679e63?w=800&h=600&fit=crop&crop=center';
      }
      if (shipName.includes('볼텍스') || shipName.includes('vortex')) {
        // 로얄캐리비안 현대식 크루즈선
        return 'https://images.unsplash.com/photo-1605538883669-825200433431?w=800&h=600&fit=crop&crop=center';
      }
      // 기본 로얄캐리비안 크루즈선
      return 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop&crop=center';
    }
    
    // 노르웨이안 크루즈 라인 - 실제 선박 이미지
    if (cruiseLineName.includes('norwegian')) {
      if (shipName.includes('에픽') || shipName.includes('epic')) {
        // Norwegian Epic 실제 이미지 (특징적인 컬러풀한 디자인)
        return 'https://images.unsplash.com/photo-1596969837041-31c1ab5b0a8c?w=800&h=600&fit=crop&crop=center';
      }
      // 기본 노르웨이안 크루즈선
      return 'https://images.unsplash.com/photo-1548781721-c61d8da5b4cb?w=800&h=600&fit=crop&crop=center';
    }
    
    // MSC 크루즈 - 유럽 스타일 크루즈선
    if (cruiseLineName.includes('msc')) {
      if (shipName.includes('시사이드') || shipName.includes('seaside')) {
        // MSC Seaside 실제 이미지 (특징적인 외관)
        return 'https://images.unsplash.com/photo-1511593358241-7eea1f3c84e5?w=800&h=600&fit=crop&crop=center';
      }
      return 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&crop=center';
    }
    
    // 프린세스 크루즈 - 럭셔리 크루즈선
    if (cruiseLineName.includes('princess')) {
      if (shipName.includes('디스커버리') || shipName.includes('discovery')) {
        // Discovery Princess 실제 이미지
        return 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=center';
      }
      return 'https://images.unsplash.com/photo-1605538883669-825200433431?w=800&h=600&fit=crop&crop=center';
    }
    
    // 아시아 크루즈선 (Dream Cruises, Star Cruises 등)
    if (cruiseLineName.includes('dream') || cruiseLineName.includes('world') || cruiseLineName.includes('star')) {
      if (shipName.includes('월드') || shipName.includes('world')) {
        // World Dream 아시아 크루즈선
        return 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=600&fit=crop&crop=center';
      }
      if (shipName.includes('아시아') || shipName.includes('asia')) {
        // 아시아 지역 크루즈선
        return 'https://images.unsplash.com/photo-1605408499391-6368c628ef42?w=800&h=600&fit=crop&crop=center';
      }
      if (shipName.includes('스타') || shipName.includes('star')) {
        // Star Cruises 아시아 선박
        return 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop&crop=center';
      }
      return 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop&crop=center';
    }
    
    // 클룩 플랫폼 크루즈 (주로 아시아 지역 소형 크루즈)
    if (cruise.platform === 'Klook') {
      // 발리, 동남아 지역 크루즈
      return 'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?w=800&h=600&fit=crop&crop=center';
    }
    
    // 기본 대형 크루즈선 이미지
    return 'https://images.unsplash.com/photo-1570704188024-d7ad4c5bc49c?w=800&h=600&fit=crop&crop=center';
  };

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
          <div className="w-full h-48 md:h-full relative overflow-hidden">
            <img 
              src={getCruiseShipImage()}
              alt={`${cruise.cruiseLine.name} ${cruise.name}`}
              className="w-full h-full object-cover"
              onLoad={() => console.log(`Image loaded: ${cruise.name} - ${getCruiseShipImage()}`)}
              onError={(e) => {
                console.log(`Image failed to load: ${cruise.name} - ${getCruiseShipImage()}`);
                const target = e.target as HTMLImageElement;
                target.src = "data:image/svg+xml," + encodeURIComponent(`
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 600">
                    <defs>
                      <linearGradient id="oceanGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#87CEEB"/>
                        <stop offset="40%" stop-color="#4682B4"/>
                        <stop offset="100%" stop-color="#1E3A8A"/>
                      </linearGradient>
                    </defs>
                    <rect width="1000" height="600" fill="url(#oceanGradient)"/>
                    <text x="500" y="300" text-anchor="middle" fill="white" font-size="48" font-family="Arial">${cruise.name || '크루즈'}</text>
                  </svg>
                `);
              }}
            />
            
            {/* 오버레이 그라데이션 */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div>
            {/* 크루즈선 브랜드 로고 영역 */}
            <div className="absolute top-3 left-3">
              <div className="bg-white bg-opacity-90 text-blue-900 px-2 py-1 rounded text-xs font-bold">
                {cruise.cruiseLine.name}
              </div>
            </div>
            
            {/* 판매사 정보 */}
            <div className="absolute top-3 right-3">
              <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
                {cruise.platform || cruise.name || "크루즈마켓"}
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
              <div className="flex items-center mb-1 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => cruise.id && window.open(`/reviews/${cruise.id}`, '_blank')}>
                {renderStars(cruise.rating)}
                <span className="text-sm text-gray-600 ml-1">{cruise.rating}</span>
              </div>
              <p className="text-xs text-gray-500 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => cruise.id && window.open(`/reviews/${cruise.id}`, '_blank')}>
                {(cruise.reviewCount || 0).toLocaleString()} 리뷰
              </p>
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
