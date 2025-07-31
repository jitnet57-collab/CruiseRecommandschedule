import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Ship, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  BarChart3,
  Settings,
  LogOut
} from "lucide-react";
import type { BookingWithCruise, CruiseWithDetails } from "@shared/schema";

export default function AdminDashboard() {
  const { data: cruises } = useQuery<CruiseWithDetails[]>({
    queryKey: ["/api/cruises"],
  });

  const { data: allBookings } = useQuery<BookingWithCruise[]>({
    queryKey: ["/api/admin/bookings"],
    queryFn: async () => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        throw new Error("관리자 인증이 필요합니다");
      }
      
      const response = await fetch("/api/admin/bookings", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminInfo");
          window.location.href = "/admin-login";
        }
        throw new Error("예약 목록을 불러올 수 없습니다");
      }
      
      return response.json();
    },
    retry: false,
  });

  const stats = {
    totalCruises: cruises?.length || 0,
    totalBookings: allBookings?.length || 0,
    totalRevenue: allBookings?.reduce((sum, booking) => sum + parseInt(booking.totalPrice), 0) || 0,
    activeUsers: new Set(allBookings?.map(booking => booking.userId).filter(Boolean)).size,
  };

  const recentBookings = allBookings?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <Ship className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">크루즈마켓 관리자</h1>
                <p className="text-sm text-gray-600">관리자 대시보드</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                설정
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  localStorage.removeItem("adminToken");
                  localStorage.removeItem("adminInfo");
                  window.location.href = "/admin-login";
                }}
              >
                <LogOut className="h-4 w-4 mr-2" />
                로그아웃
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 크루즈</CardTitle>
              <Ship className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCruises}</div>
              <p className="text-xs text-muted-foreground">운항 중인 크루즈</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 예약</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">전체 예약 건수</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 매출</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₩{stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">누적 매출액</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">활성 사용자</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeUsers}</div>
              <p className="text-xs text-muted-foreground">예약한 사용자</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>최근 예약</CardTitle>
              <CardDescription>최근 5건의 예약 내역</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentBookings.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">예약 내역이 없습니다.</p>
                ) : (
                  recentBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{booking.customerName}</p>
                        <p className="text-sm text-gray-600">
                          {booking.cruise?.name || booking.cruiseName || "크루즈 정보 없음"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('ko-KR') : "날짜 미상"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-ocean-600">
                          ₩{parseInt(booking.totalPrice).toLocaleString()}
                        </p>
                        <Badge variant={booking.status === "confirmed" ? "default" : "secondary"}>
                          {booking.status === "confirmed" ? "확정" : 
                           booking.status === "pending" ? "대기" : "취소"}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Popular Cruises */}
          <Card>
            <CardHeader>
              <CardTitle>인기 크루즈</CardTitle>
              <CardDescription>가장 많이 예약된 크루즈</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cruises?.filter(cruise => cruise.isPopular).slice(0, 5).map((cruise) => (
                  <div key={cruise.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{cruise.name}</p>
                      <p className="text-sm text-gray-600">{cruise.cruiseLine.name}</p>
                      <p className="text-xs text-gray-500">{cruise.route}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-ocean-600">
                        ₩{parseInt(cruise.price).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        {cruise.availableSpots}석 남음
                      </p>
                    </div>
                  </div>
                )) || (
                  <p className="text-gray-500 text-center py-8">크루즈 정보가 없습니다.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>빠른 관리</CardTitle>
              <CardDescription>자주 사용하는 관리 기능</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-20 flex-col">
                  <Ship className="h-6 w-6 mb-2" />
                  크루즈 관리
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Calendar className="h-6 w-6 mb-2" />
                  예약 관리
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Users className="h-6 w-6 mb-2" />
                  회원 관리
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <BarChart3 className="h-6 w-6 mb-2" />
                  통계 보기
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}