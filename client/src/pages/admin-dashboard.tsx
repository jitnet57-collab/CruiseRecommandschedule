import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Ship, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  BarChart3,
  Settings,
  LogOut,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import type { BookingWithCruise, CruiseWithDetails } from "@shared/schema";

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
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

  // 예약 상태 업데이트 mutation
  const updateBookingStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string, status: string }) => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        throw new Error("관리자 인증이 필요합니다");
      }
      
      const response = await fetch(`/api/admin/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (!response.ok) {
        throw new Error("예약 상태 업데이트에 실패했습니다");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/bookings"] });
      toast({
        title: "상태 업데이트 완료",
        description: "예약 상태가 성공적으로 변경되었습니다.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "상태 업데이트 실패",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleStatusChange = (bookingId: string, newStatus: string) => {
    updateBookingStatusMutation.mutate({ bookingId, status: newStatus });
  };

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

        {/* 전체 예약 관리 */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>예약 관리</CardTitle>
              <CardDescription>전체 예약 목록 및 상태 관리 (총 {allBookings?.length || 0}건)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {allBookings?.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                    <div className="flex-1">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="font-medium text-gray-900">{booking.customerName}</p>
                          <p className="text-sm text-gray-600">{booking.customerEmail}</p>
                          <p className="text-xs text-gray-500">{booking.customerPhone}</p>
                        </div>
                        <div className="text-sm">
                          <p className="font-medium">{booking.cruise?.name || booking.cruiseName || "크루즈 정보 없음"}</p>
                          <p className="text-gray-600">{booking.cruise?.cruiseLine?.name} • {booking.cabinType}</p>
                          <p className="text-gray-500">예약일: {booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString('ko-KR') : 'N/A'}</p>
                          <p className="text-gray-500">출발일: {booking.departureDate ? new Date(booking.departureDate).toLocaleDateString('ko-KR') : 'N/A'}</p>
                        </div>
                        <div className="text-sm">
                          <p className="font-semibold text-gray-900">{parseInt(booking.totalPrice).toLocaleString()}원</p>
                          <p className="text-gray-600">{booking.passengers}명</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Badge 
                        variant={booking.status === "confirmed" ? "default" : booking.status === "pending" ? "secondary" : "destructive"}
                        className="min-w-[60px] justify-center"
                      >
                        {booking.status === "confirmed" ? "확정" : booking.status === "pending" ? "대기" : "취소"}
                      </Badge>
                      
                      {/* 상태 변경 버튼들 */}
                      <div className="flex space-x-1">
                        {booking.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(booking.id!, "confirmed")}
                            disabled={updateBookingStatusMutation.isPending}
                            className="h-8 w-8 p-0"
                            title="예약 확정"
                          >
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                        
                        {booking.status === "confirmed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(booking.id!, "pending")}
                            disabled={updateBookingStatusMutation.isPending}
                            className="h-8 w-8 p-0"
                            title="대기로 변경"
                          >
                            <Clock className="h-4 w-4 text-yellow-600" />
                          </Button>
                        )}
                        
                        {(booking.status === "pending" || booking.status === "confirmed") && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(booking.id!, "cancelled")}
                            disabled={updateBookingStatusMutation.isPending}
                            className="h-8 w-8 p-0"
                            title="예약 취소"
                          >
                            <XCircle className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8 text-gray-500">
                    예약 내역이 없습니다.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}