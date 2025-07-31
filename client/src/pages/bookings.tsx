import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Phone, Mail, DollarSign } from "lucide-react";
import type { Booking } from "@shared/schema";

export default function Bookings() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "로그인이 필요합니다",
        description: "예약 내역을 확인하려면 로그인해 주세요.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: bookings, isLoading: bookingsLoading } = useQuery<Booking[]>({
    queryKey: ["/api/auth/bookings"],
    enabled: isAuthenticated,
  });

  if (isLoading || bookingsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-8"></div>
            <div className="grid gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge className="bg-green-100 text-green-800">확정</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">대기중</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-800">취소됨</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">예약 내역</h1>
          <Badge variant="outline" className="text-sm">
            총 {bookings?.length || 0}건
          </Badge>
        </div>

        {!bookings || bookings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="text-gray-400 mb-4">
                <Calendar className="h-16 w-16" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                예약 내역이 없습니다
              </h3>
              <p className="text-gray-600 text-center mb-6">
                아직 예약하신 크루즈가 없습니다.<br />
                다양한 크루즈 상품을 둘러보세요!
              </p>
              <Button onClick={() => window.location.href = "/"}>
                크루즈 둘러보기
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-ocean-600 to-ocean-700 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        예약 #{booking.id.slice(0, 8)}
                      </CardTitle>
                      <CardDescription className="text-ocean-100">
                        {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('ko-KR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }) : "날짜 미상"} 예약
                      </CardDescription>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>
                </CardHeader>
                
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Booking Details */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 flex items-center">
                        <Users className="mr-2 h-4 w-4" />
                        예약 정보
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">승객 수:</span>
                          <span className="font-medium">{booking.passengers}명</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">선실 유형:</span>
                          <span className="font-medium">{(booking as any).cabinType || '스탠다드'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">기간:</span>
                          <span className="font-medium">{(booking as any).duration || 7}일</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">총 금액:</span>
                          <span className="font-medium text-ocean-600">
                            ₩{parseInt(booking.totalPrice).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 flex items-center">
                        <Mail className="mr-2 h-4 w-4" />
                        연락처 정보
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600">예약자명:</span>
                          <p className="font-medium text-gray-900">{booking.customerName}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">이메일:</span>
                          <p className="font-medium text-blue-600">{booking.customerEmail}</p>
                        </div>
                        {booking.customerPhone && (
                          <div>
                            <span className="text-gray-600">연락처:</span>
                            <p className="font-medium">{booking.customerPhone}</p>
                          </div>
                        )}
                        {booking.specialRequests && (
                          <div>
                            <span className="text-gray-600">특별 요청:</span>
                            <p className="font-medium text-sm bg-yellow-50 p-2 rounded border-l-3 border-yellow-400">
                              {booking.specialRequests}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Date Information */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900 flex items-center">
                        <Calendar className="mr-2 h-4 w-4" />
                        일정 정보
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600">예약 일시:</span>
                          <p className="font-medium">
                            {(booking as any).bookingDate ? 
                              new Date((booking as any).bookingDate).toLocaleDateString('ko-KR') + ' ' +
                              ((booking as any).bookingTime || new Date((booking as any).bookingDate).toTimeString().slice(0, 5)) :
                              (booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('ko-KR') : '날짜 미상')
                            }
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-600">출발 날짜:</span>
                          <p className="font-medium">
                            {(booking as any).departureDate ? 
                              new Date((booking as any).departureDate).toLocaleDateString('ko-KR') : 
                              '미정'
                            }
                          </p>
                        </div>
                        {(booking as any).returnDate && (
                          <div>
                            <span className="text-gray-600">귀항 날짜:</span>
                            <p className="font-medium">
                              {new Date((booking as any).returnDate).toLocaleDateString('ko-KR')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end mt-6 pt-4 border-t space-x-3">
                    <Button variant="outline" size="sm">
                      예약 상세보기
                    </Button>
                    {booking.status === "pending" && (
                      <Button variant="destructive" size="sm">
                        예약 취소
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}