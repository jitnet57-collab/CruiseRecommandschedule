import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import type { CruiseWithDetails } from "@shared/schema";

interface ComparisonTableProps {
  cruises: CruiseWithDetails[];
  onBook: (cruiseId: string) => void;
}

export function ComparisonTable({ cruises, onBook }: ComparisonTableProps) {
  const formatPrice = (price: string) => {
    return `₩${parseInt(price).toLocaleString()}`;
  };

  const renderStars = (rating: string) => {
    const ratingNum = parseFloat(rating);
    const fullStars = Math.floor(ratingNum);
    
    return (
      <div className="flex justify-center text-yellow-400 mb-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < fullStars ? "fill-current" : ""}
          />
        ))}
      </div>
    );
  };

  const getDiscountLabel = (cruise: CruiseWithDetails) => {
    if (cruise.discount && cruise.discount > 0) {
      return <div className="text-sm text-green-600">{cruise.discount}% 할인</div>;
    }
    if (cruise.isPopular) {
      return <div className="text-sm text-purple-600">베스트</div>;
    }
    return <div className="text-sm text-blue-600">조기예약</div>;
  };

  if (cruises.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-gray-500">비교할 크루즈를 선택해주세요.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-center">크루즈 비교하기</CardTitle>
        <p className="text-center text-gray-600">선택한 크루즈들을 한눈에 비교해보세요</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-4xl">
            <thead>
              <tr className="border-b">
                <th className="text-left py-4 px-6 font-semibold text-gray-900">크루즈 정보</th>
                {cruises.map((cruise) => (
                  <th key={cruise.id} className="text-center py-4 px-6">
                    <div className="w-full h-32 bg-gradient-to-br from-ocean-200 to-ocean-400 rounded-lg mb-2 flex items-center justify-center">
                      <div className="text-white text-center">
                        <div className="text-2xl mb-1">🚢</div>
                        <p className="text-xs opacity-90">{cruise.name}</p>
                      </div>
                    </div>
                    <h3 className="font-bold text-gray-900">{cruise.name}</h3>
                    <p className="text-sm ocean-text">{cruise.cruiseLine.name}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900">가격 (1인 기준)</td>
                {cruises.map((cruise) => (
                  <td key={cruise.id} className="py-4 px-6 text-center">
                    <span className="text-2xl font-bold text-gray-900">
                      {formatPrice(cruise.price)}
                    </span>
                    {getDiscountLabel(cruise)}
                  </td>
                ))}
              </tr>
              <tr className="border-b hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900">여행 기간</td>
                {cruises.map((cruise) => (
                  <td key={cruise.id} className="py-4 px-6 text-center">
                    {cruise.duration}일 {cruise.duration - 1}박
                  </td>
                ))}
              </tr>
              <tr className="border-b hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900">승객 정원</td>
                {cruises.map((cruise) => (
                  <td key={cruise.id} className="py-4 px-6 text-center">
                    {cruise.capacity.toLocaleString()}명
                  </td>
                ))}
              </tr>
              <tr className="border-b hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900">평점</td>
                {cruises.map((cruise) => (
                  <td key={cruise.id} className="py-4 px-6 text-center">
                    {renderStars(cruise.rating)}
                    <span className="text-sm text-gray-600">
                      {cruise.rating} ({(cruise.reviewCount || 0).toLocaleString()} 리뷰)
                    </span>
                  </td>
                ))}
              </tr>
              <tr className="border-b hover:bg-gray-50">
                <td className="py-4 px-6 font-medium text-gray-900">주요 시설</td>
                {cruises.map((cruise) => (
                  <td key={cruise.id} className="py-4 px-6 text-center text-sm">
                    {(cruise.amenities || []).map((amenity, index) => (
                      <div key={index}>{amenity}</div>
                    ))}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-4 px-6"></td>
                {cruises.map((cruise) => (
                  <td key={cruise.id} className="py-4 px-6 text-center">
                    <Button 
                      className="ocean-bg ocean-bg-hover text-white w-full"
                      onClick={() => onBook(cruise.id)}
                    >
                      예약하기
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
