import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, ArrowLeft, User, Calendar, ThumbsUp, ThumbsDown, Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CruiseWithDetails } from "@shared/schema";

interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  content: string;
  pros: string[];
  cons: string[];
  travelDate: string;
  reviewDate: string;
  cabinType: string;
  isVerified: boolean;
  helpfulCount: number;
  photos?: string[];
}

// Mock review data - 실제로는 API에서 가져올 데이터
const generateMockReviews = (cruiseId: string): Review[] => {
  const reviewTemplates = [
    {
      rating: 5,
      title: "환상적인 크루즈 여행!",
      content: "가족과 함께한 최고의 휴가였습니다. 서비스가 정말 좋았고 음식도 다양하고 맛있었어요. 특히 뷔페 레스토랑의 해산물이 신선하고 맛있었습니다.",
      pros: ["친절한 서비스", "다양한 음식", "깨끗한 시설", "좋은 엔터테인먼트"],
      cons: ["와이파이가 느림"],
      cabinType: "발코니 객실",
      userName: "김**"
    },
    {
      rating: 4,
      title: "전반적으로 만족스러운 여행",
      content: "처음 크루즈 여행이었는데 생각보다 좋았습니다. 객실은 조금 작았지만 청결했고, 직원들이 매우 친절했어요. 쇼 프로그램도 볼만했습니다.",
      pros: ["친절한 직원", "좋은 쇼", "맛있는 음식"],
      cons: ["객실이 작음", "인터넷 불안정"],
      cabinType: "내부 객실",
      userName: "이**"
    },
    {
      rating: 5,
      title: "럭셔리한 경험",
      content: "스위트룸을 예약했는데 정말 만족스러웠습니다. 개인 발코니에서 바라본 바다 전망이 환상적이었고, 컨시어지 서비스도 훌륭했어요.",
      pros: ["넓은 객실", "훌륭한 전망", "프리미엄 서비스", "고급 레스토랑"],
      cons: ["가격이 비쌈"],
      cabinType: "스위트",
      userName: "박**"
    },
    {
      rating: 3,
      title: "괜찮은 여행",
      content: "기대했던 것보다는 조금 아쉬웠지만 나쁘지 않았습니다. 음식은 좋았지만 일부 시설이 오래된 느낌이었어요.",
      pros: ["맛있는 음식", "다양한 활동"],
      cons: ["시설이 오래됨", "대기시간이 김"],
      cabinType: "오션뷰",
      userName: "최**"
    },
    {
      rating: 4,
      title: "가족 여행으로 추천",
      content: "아이들과 함께 갔는데 키즈클럽이나 수영장 등 아이들이 즐길 거리가 많았어요. 가족 여행지로는 정말 좋습니다.",
      pros: ["아이들 시설", "안전한 환경", "가족 친화적"],
      cons: ["소음이 많음"],
      cabinType: "패밀리룸",
      userName: "정**"
    }
  ];

  return reviewTemplates.map((template, index) => ({
    id: `${cruiseId}-review-${index}`,
    userId: `user-${index}`,
    userName: template.userName,
    rating: template.rating,
    title: template.title,
    content: template.content,
    pros: template.pros,
    cons: template.cons,
    travelDate: new Date(2024 - Math.floor(Math.random() * 2), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
    reviewDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString(),
    cabinType: template.cabinType,
    isVerified: Math.random() > 0.2,
    helpfulCount: Math.floor(Math.random() * 50) + 1,
  }));
};

export default function CruiseReviews() {
  const [, params] = useRoute("/reviews/:cruiseId");
  const cruiseId = params?.cruiseId;
  const [sortBy, setSortBy] = useState("newest");
  const [filterRating, setFilterRating] = useState("all");

  // Fetch cruise details
  const { data: cruise, isLoading: cruiseLoading } = useQuery<CruiseWithDetails>({
    queryKey: ["/api/cruises", cruiseId],
    enabled: !!cruiseId,
  });

  // Generate mock reviews
  const reviews = cruiseId ? generateMockReviews(cruiseId) : [];

  // Filter and sort reviews
  const filteredReviews = reviews
    .filter(review => filterRating === "all" || review.rating.toString() === filterRating)
    .sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime();
        case "oldest":
          return new Date(a.reviewDate).getTime() - new Date(b.reviewDate).getTime();
        case "highest":
          return b.rating - a.rating;
        case "lowest":
          return a.rating - b.rating;
        case "helpful":
          return b.helpfulCount - a.helpfulCount;
        default:
          return 0;
      }
    });

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? "text-yellow-400 fill-current" : "text-gray-300"}`}
      />
    ));
  };

  const getRatingDistribution = () => {
    const distribution = [0, 0, 0, 0, 0];
    reviews.forEach(review => {
      distribution[review.rating - 1]++;
    });
    return distribution.reverse();
  };

  if (cruiseLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="container mx-auto max-w-6xl">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-64 w-full mb-6" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!cruise) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="container mx-auto max-w-6xl">
          <Button
            variant="ghost"
            onClick={() => window.history.back()}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            돌아가기
          </Button>
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">크루즈를 찾을 수 없습니다</h1>
            <p className="text-gray-600">요청하신 크루즈 정보가 존재하지 않습니다.</p>
          </div>
        </div>
      </div>
    );
  }

  const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const ratingDistribution = getRatingDistribution();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => window.history.back()}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            돌아가기
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{cruise.name} 리뷰</h1>
          <p className="text-gray-600">{cruise.cruiseLine.name} • {cruise.route}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Review Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>리뷰 요약</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <div className="text-4xl font-bold text-gray-900 mb-2">
                    {avgRating.toFixed(1)}
                  </div>
                  <div className="flex justify-center mb-2">
                    {renderStars(Math.round(avgRating))}
                  </div>
                  <p className="text-gray-600">{reviews.length}개의 리뷰</p>
                </div>

                {/* Rating Distribution */}
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating, index) => (
                    <div key={rating} className="flex items-center space-x-2">
                      <span className="text-sm w-3">{rating}</span>
                      <Star className="w-3 h-3 text-yellow-400 fill-current" />
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{
                            width: `${reviews.length > 0 ? (ratingDistribution[index] / reviews.length) * 100 : 0}%`
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-600 w-8">
                        {ratingDistribution[index]}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">최신순</SelectItem>
                  <SelectItem value="oldest">오래된순</SelectItem>
                  <SelectItem value="highest">평점 높은순</SelectItem>
                  <SelectItem value="lowest">평점 낮은순</SelectItem>
                  <SelectItem value="helpful">도움순</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterRating} onValueChange={setFilterRating}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 평점</SelectItem>
                  <SelectItem value="5">5점</SelectItem>
                  <SelectItem value="4">4점</SelectItem>
                  <SelectItem value="3">3점</SelectItem>
                  <SelectItem value="2">2점</SelectItem>
                  <SelectItem value="1">1점</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reviews */}
            <div className="space-y-6">
              {filteredReviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-gray-900">{review.userName}</h4>
                            {review.isVerified && (
                              <Badge variant="outline" className="text-xs">
                                인증된 구매자
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(review.reviewDate).toLocaleDateString('ko-KR')}</span>
                            <span>•</span>
                            <span>{review.cabinType}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {renderStars(review.rating)}
                      </div>
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-2">{review.title}</h3>
                    <p className="text-gray-700 mb-4 leading-relaxed">{review.content}</p>

                    {/* Pros and Cons */}
                    {(review.pros.length > 0 || review.cons.length > 0) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        {review.pros.length > 0 && (
                          <div>
                            <h5 className="font-medium text-green-700 mb-2 flex items-center">
                              <ThumbsUp className="w-4 h-4 mr-1" />
                              좋았던 점
                            </h5>
                            <ul className="text-sm space-y-1">
                              {review.pros.map((pro, index) => (
                                <li key={index} className="text-green-600">• {pro}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {review.cons.length > 0 && (
                          <div>
                            <h5 className="font-medium text-red-700 mb-2 flex items-center">
                              <ThumbsDown className="w-4 h-4 mr-1" />
                              아쉬웠던 점
                            </h5>
                            <ul className="text-sm space-y-1">
                              {review.cons.map((con, index) => (
                                <li key={index} className="text-red-600">• {con}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Helpful count */}
                    <div className="flex justify-between items-center pt-4 border-t">
                      <span className="text-sm text-gray-500">
                        이 리뷰가 도움이 되었나요?
                      </span>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <ThumbsUp className="w-4 h-4 mr-1" />
                          도움됨 ({review.helpfulCount})
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredReviews.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">선택한 조건에 맞는 리뷰가 없습니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}