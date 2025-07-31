import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Users, Ship, MessageSquare, Star, Phone, Mail } from "lucide-react";
import type { BookingWithDetails } from "@shared/schema";

function BookingStatusBadge({ status }: { status: string }) {
  const variants = {
    pending: "secondary",
    confirmed: "default",
    paid: "default",
    cancelled: "destructive",
    completed: "default",
  } as const;

  const colors = {
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    paid: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    completed: "bg-purple-100 text-purple-800",
  } as const;

  return (
    <Badge className={colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
      {status === 'pending' && '대기중'}
      {status === 'confirmed' && '확정'}
      {status === 'paid' && '결제완료'}
      {status === 'cancelled' && '취소'}
      {status === 'completed' && '완료'}
    </Badge>
  );
}

function PaymentStatusBadge({ status }: { status: string }) {
  const colors = {
    pending: "bg-yellow-100 text-yellow-800",
    processing: "bg-blue-100 text-blue-800", 
    succeeded: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-800",
  } as const;

  return (
    <Badge className={colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
      {status === 'pending' && '대기중'}
      {status === 'processing' && '처리중'}
      {status === 'succeeded' && '완료'}
      {status === 'failed' && '실패'}
      {status === 'cancelled' && '취소'}
    </Badge>
  );
}

function FeedbackDialog({ booking }: { booking: BookingWithDetails }) {
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState(5);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const feedbackMutation = useMutation({
    mutationFn: (data: { bookingId: string; feedbackText: string; rating: number; adminUserId: number }) =>
      apiRequest("POST", "/api/admin/feedback", data),
    onSuccess: () => {
      toast({
        title: "피드백 등록 완료",
        description: "고객 피드백이 성공적으로 등록되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/bookings"] });
      setFeedbackText("");
      setRating(5);
    },
    onError: () => {
      toast({
        title: "피드백 등록 실패",
        description: "피드백 등록 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!feedbackText.trim()) {
      toast({
        title: "입력 오류",
        description: "피드백 내용을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    feedbackMutation.mutate({
      bookingId: booking.id,
      feedbackText,
      rating,
      adminUserId: 1, // 실제로는 로그인된 관리자 ID를 사용
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <MessageSquare className="h-4 w-4 mr-1" />
          피드백 등록
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>고객 피드백 등록</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="rating">평점</Label>
            <div className="flex space-x-1 mt-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className={`p-1 ${
                    value <= rating ? "text-yellow-400" : "text-gray-300"
                  }`}
                >
                  <Star className="h-6 w-6 fill-current" />
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <Label htmlFor="feedback">피드백 내용</Label>
            <Textarea
              id="feedback"
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="고객 서비스 관련 피드백을 작성해주세요..."
              className="mt-1"
              rows={4}
            />
          </div>

          <Button 
            onClick={handleSubmit}
            disabled={feedbackMutation.isPending}
            className="w-full"
          >
            {feedbackMutation.isPending ? "등록 중..." : "피드백 등록"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Admin() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ["/api/admin/bookings"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-ocean-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const bookingsData = bookings as BookingWithDetails[] || [];
  
  // 통계 계산
  const totalBookings = bookingsData.length;
  const completedBookings = bookingsData.filter(b => b.status === 'completed').length;
  const pendingBookings = bookingsData.filter(b => b.status === 'pending').length;
  const totalRevenue = bookingsData
    .filter(b => b.paymentStatus === 'succeeded')
    .reduce((sum, b) => sum + parseFloat(b.totalPrice), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">관리자 대시보드</h1>
          <p className="text-gray-600 mt-2">크루즈마켓 예약 및 고객 관리</p>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">전체 예약</CardTitle>
              <Ship className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBookings}</div>
              <p className="text-xs text-muted-foreground">총 예약 건수</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">완료된 예약</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedBookings}</div>
              <p className="text-xs text-muted-foreground">완료 건수</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">대기 중인 예약</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingBookings}</div>
              <p className="text-xs text-muted-foreground">처리 대기 중</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">총 매출</CardTitle>
              <div className="text-lg font-bold">₩</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₩{totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">결제 완료 건</p>
            </CardContent>
          </Card>
        </div>

        {/* 예약 목록 */}
        <Card>
          <CardHeader>
            <CardTitle>예약 관리</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>예약 ID</TableHead>
                    <TableHead>고객 정보</TableHead>
                    <TableHead>크루즈 정보</TableHead>
                    <TableHead>승객 수</TableHead>
                    <TableHead>총 금액</TableHead>
                    <TableHead>예약 상태</TableHead>
                    <TableHead>결제 상태</TableHead>
                    <TableHead>예약일</TableHead>
                    <TableHead>액션</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookingsData.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-mono text-sm">
                        {booking.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{booking.customerName}</div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Mail className="h-3 w-3 mr-1" />
                            {booking.customerEmail}
                          </div>
                          {booking.customerPhone && (
                            <div className="text-sm text-gray-500 flex items-center">
                              <Phone className="h-3 w-3 mr-1" />
                              {booking.customerPhone}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{booking.cruise.name}</div>
                          <div className="text-sm text-gray-500">
                            {booking.cruise.cruiseLine.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {booking.cruise.duration}일 • {booking.cruise.destination.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{booking.passengers}명</TableCell>
                      <TableCell className="font-medium">
                        ₩{booking.totalPrice ? parseFloat(booking.totalPrice).toLocaleString() : '0'}
                      </TableCell>
                      <TableCell>
                        <BookingStatusBadge status={booking.status} />
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </TableCell>
                      <TableCell>
                        {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('ko-KR') : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <FeedbackDialog booking={booking} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}