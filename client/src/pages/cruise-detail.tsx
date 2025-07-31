import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingModal } from "@/components/booking-modal";
import { ArrowLeft, Calendar, Users, Bed, Star, MapPin, Clock, ExternalLink } from "lucide-react";
import type { CruiseWithDetails } from "@shared/schema";

export default function CruiseDetail() {
  const [match, params] = useRoute("/cruise/:id");
  const cruiseId = params?.id;
  const [showBookingModal, setShowBookingModal] = useState(false);

  const { data: cruise, isLoading, error } = useQuery<CruiseWithDetails>({
    queryKey: [`/api/cruises/${cruiseId}`],
    enabled: !!cruiseId,
  });

  if (!match || !cruiseId) {
    return <div>Invalid cruise ID</div>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-32 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-64 w-full mb-6" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div>
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !cruise) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-gray-500">크루즈 정보를 찾을 수 없습니다.</p>
            <Button className="mt-4" onClick={() => window.history.back()}>
              뒤로 가기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formatPrice = (price: string) => {
    return `₩${parseInt(price).toLocaleString()}`;
  };

  const renderStars = (rating: string) => {
    const ratingNum = parseFloat(rating);
    const fullStars = Math.floor(ratingNum);
    
    return (
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={20}
            className={i < fullStars ? "fill-current" : ""}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button 
          variant="ghost" 
          className="mb-6"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          뒤로 가기
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Hero Image */}
            <Card className="mb-6">
              <div className="w-full h-64 bg-gradient-to-br from-ocean-200 to-ocean-400 rounded-t-lg flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="text-6xl mb-4">🚢</div>
                  <p className="text-lg opacity-90">{cruise.name}</p>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{cruise.name}</h1>
                    <p className="ocean-text font-medium text-lg">{cruise.cruiseLine.name}</p>
                    <div className="flex items-center mt-2 mb-2">
                      {cruise.rating && renderStars(cruise.rating)}
                      <span className="ml-2 text-gray-600">
                        {cruise.rating || "평점 없음"} {cruise.rating && `(${(cruise.reviewCount || 0).toLocaleString()} 리뷰)`}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="text-sm">
                        선사플랫폼: {cruise.platform || "크루즈마켓"}
                      </Badge>
                      {cruise.bookingUrl && (
                        <a 
                          href={cruise.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
                        >
                          외부 예약 <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  {cruise.isPopular && (
                    <Badge className="bg-purple-100 text-purple-800">베스트</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Calendar className="ocean-text mb-2 mx-auto" size={24} />
                    <p className="text-sm text-gray-600">기간</p>
                    <p className="font-medium">{cruise.duration}일 {cruise.duration - 1}박</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Users className="ocean-text mb-2 mx-auto" size={24} />
                    <p className="text-sm text-gray-600">승객 정원</p>
                    <p className="font-medium">{cruise.capacity.toLocaleString()}명</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Bed className="ocean-text mb-2 mx-auto" size={24} />
                    <p className="text-sm text-gray-600">객실 타입</p>
                    <p className="font-medium">{cruise.cabinType}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <MapPin className="ocean-text mb-2 mx-auto" size={24} />
                    <p className="text-sm text-gray-600">출발지</p>
                    <p className="font-medium">{cruise.departurePort}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold text-gray-900 mb-2">항로</h3>
                  <p className="text-gray-600">{cruise.route}</p>
                </div>
              </CardContent>
            </Card>

            {/* Amenities */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>주요 시설</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(cruise.amenities || []).map((amenity, index) => (
                    <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 bg-ocean-500 rounded-full mr-3"></div>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Inclusions */}
            <Card>
              <CardHeader>
                <CardTitle>포함 사항</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {(cruise.inclusions || []).map((inclusion, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      <span>{inclusion}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-8">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-gray-900">
                    {formatPrice(cruise.price)}
                  </div>
                  <p className="text-gray-500">1인 기준</p>
                  {cruise.discount && cruise.discount > 0 && (
                    <div className="mt-2">
                      <span className="text-sm text-gray-500 line-through">
                        {formatPrice(cruise.originalPrice || cruise.price)}
                      </span>
                      <Badge className="ml-2 bg-green-100 text-green-800">
                        {cruise.discount}% 할인
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">출발일</span>
                    <span className="font-medium">
                      {new Date(cruise.departureDate).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">잔여 좌석</span>
                    <span className="font-medium text-green-600">
                      {cruise.availableSpots}석
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">목적지</span>
                    <span className="font-medium">{cruise.destination.name}</span>
                  </div>
                </div>

                <Button 
                  className="w-full ocean-bg ocean-bg-hover text-white font-semibold py-3"
                  onClick={() => setShowBookingModal(true)}
                >
                  지금 예약하기
                </Button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  예약 변경 및 취소 가능
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Booking Modal */}
        <BookingModal 
          cruise={cruise}
          isOpen={showBookingModal}
          onClose={() => setShowBookingModal(false)}
        />
      </div>
    </div>
  );
}
