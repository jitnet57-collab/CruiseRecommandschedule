import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { CruiseWithDetails } from "@shared/schema";

const bookingSchema = z.object({
  customerName: z.string().min(2, "이름을 입력해주세요"),
  customerEmail: z.string().email("유효한 이메일을 입력해주세요"),
  customerPhone: z.string().optional(),
  passengers: z.coerce.number().min(1, "승객 수를 선택해주세요"),
  specialRequests: z.string().optional(),
  cabinType: z.string().min(1, "선실 유형을 선택해주세요"),
  departureDate: z.string().min(1, "출발 날짜를 선택해주세요"),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface BookingModalProps {
  cruise: CruiseWithDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BookingModal({ cruise, isOpen, onClose }: BookingModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      passengers: 2,
      cabinType: "내부객실",
      departureDate: "",
    },
  });

  const passengers = watch("passengers");

  // 크루즈가 변경될 때마다 출발일자를 업데이트
  useEffect(() => {
    if (cruise?.departureDate) {
      const departureDate = new Date(cruise.departureDate).toISOString().split('T')[0];
      setValue("departureDate", departureDate);
      console.log('📅 Setting cruise departure date:', departureDate);
    }
  }, [cruise, setValue]);

  const formatPrice = (price: string) => {
    return `₩${parseInt(price).toLocaleString()}`;
  };

  const getCabinPrice = (cabinType: string) => {
    if (!cruise) return 0;
    
    switch (cabinType) {
      case "내부객실":
        return parseInt(cruise.interiorPrice || cruise.price);
      case "오션뷰":
        return parseInt(cruise.oceanViewPrice || cruise.price);
      case "발코니":
        return parseInt(cruise.balconyPrice || cruise.price);
      case "스위트":
        return parseInt(cruise.suitePrice || cruise.price);
      default:
        return parseInt(cruise.price);
    }
  };

  const calculateTotal = () => {
    if (!cruise || !passengers) return 0;
    const selectedCabinType = watch("cabinType");
    const cabinPrice = getCabinPrice(selectedCabinType);
    return cabinPrice * passengers;
  };

  const onSubmit = async (data: BookingFormData) => {
    if (!cruise) return;

    setIsSubmitting(true);
    try {
      const now = new Date();
      const departureDate = new Date(data.departureDate);
      const returnDate = new Date(departureDate);
      returnDate.setDate(returnDate.getDate() + (cruise.duration || 7));

      const bookingData = {
        cruiseId: cruise.id,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone || "",
        passengers: data.passengers,
        specialRequests: data.specialRequests || "",
        totalPrice: calculateTotal().toString(),
        // 새로운 상세 정보
        bookingDate: now.toISOString(),
        bookingTime: now.toTimeString().slice(0, 5),
        cruiseName: cruise.name,
        cabinType: data.cabinType,
        duration: cruise.duration,
        departureDate: departureDate.toISOString(),
        returnDate: returnDate.toISOString(),
      };

      await apiRequest("POST", "/api/bookings", bookingData);
      
      toast({
        title: "예약 완료",
        description: `${cruise.name} 크루즈 예약이 성공적으로 완료되었습니다.`,
      });

      reset();
      onClose();
    } catch (error) {
      toast({
        title: "예약 실패",
        description: "예약 처리 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cruise) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">크루즈 예약</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Cruise Summary */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-lg mb-2">{cruise.name}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">크루즈선사:</span>
                <span className="ml-2 font-medium">{cruise.cruiseLine.name}</span>
              </div>
              <div>
                <span className="text-gray-600">기간:</span>
                <span className="ml-2 font-medium">{cruise.duration}일 {cruise.duration - 1}박</span>
              </div>
              <div>
                <span className="text-gray-600">출발지:</span>
                <span className="ml-2 font-medium">{cruise.departurePort}</span>
              </div>
              <div>
                <span className="text-gray-600">출발일:</span>
                <span className="ml-2 font-medium">
                  {new Date(cruise.departureDate).toLocaleDateString('ko-KR')}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerName">예약자 이름 *</Label>
                <Input
                  id="customerName"
                  {...register("customerName")}
                  placeholder="홍길동"
                />
                {errors.customerName && (
                  <p className="text-sm text-red-600 mt-1">{errors.customerName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="customerEmail">이메일 *</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  {...register("customerEmail")}
                  placeholder="hong@example.com"
                />
                {errors.customerEmail && (
                  <p className="text-sm text-red-600 mt-1">{errors.customerEmail.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerPhone">연락처</Label>
                <Input
                  id="customerPhone"
                  {...register("customerPhone")}
                  placeholder="010-1234-5678"
                />
              </div>

              <div>
                <Label htmlFor="passengers">승객 수 *</Label>
                <Select
                  value={passengers?.toString()}
                  onValueChange={(value) => setValue("passengers", parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="승객 수 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1명</SelectItem>
                    <SelectItem value="2">2명</SelectItem>
                    <SelectItem value="3">3명</SelectItem>
                    <SelectItem value="4">4명</SelectItem>
                    <SelectItem value="5">5명</SelectItem>
                    <SelectItem value="6">6명</SelectItem>
                  </SelectContent>
                </Select>
                {errors.passengers && (
                  <p className="text-sm text-red-600 mt-1">{errors.passengers.message}</p>
                )}
              </div>
            </div>

            {/* Cabin Type and Departure Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cabinType">선실 유형 *</Label>
                <Select
                  value={watch("cabinType")}
                  onValueChange={(value) => setValue("cabinType", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="선실 유형 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="내부객실">내부객실 ({formatPrice(cruise.interiorPrice || cruise.price)})</SelectItem>
                    <SelectItem value="오션뷰">오션뷰 ({formatPrice(cruise.oceanViewPrice || (parseInt(cruise.price) * 1.3).toString())})</SelectItem>
                    <SelectItem value="발코니">발코니 ({formatPrice(cruise.balconyPrice || (parseInt(cruise.price) * 1.6).toString())})</SelectItem>
                    <SelectItem value="스위트">스위트 ({formatPrice(cruise.suitePrice || (parseInt(cruise.price) * 2.2).toString())})</SelectItem>
                  </SelectContent>
                </Select>
                {errors.cabinType && (
                  <p className="text-sm text-red-600 mt-1">{errors.cabinType.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="departureDate">출발 날짜 *</Label>
                <Input
                  id="departureDate"
                  type="date"
                  {...register("departureDate")}
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors.departureDate && (
                  <p className="text-sm text-red-600 mt-1">{errors.departureDate.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="specialRequests">특별 요청사항</Label>
              <Textarea
                id="specialRequests"
                {...register("specialRequests")}
                placeholder="휠체어 접근성, 식단 제한 등 특별한 요청사항이 있으시면 입력해주세요"
                rows={3}
              />
            </div>

            {/* Price Summary */}
            <div className="p-4 bg-blue-50 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span>1인 요금:</span>
                <span>{formatPrice(cruise.price)}</span>
              </div>
              <div className="flex justify-between">
                <span>승객 수:</span>
                <span>{passengers}명</span>
              </div>
              <div className="border-t pt-2 flex justify-between text-lg font-bold">
                <span>총 결제 금액:</span>
                <span className="ocean-text">{formatPrice(calculateTotal().toString())}</span>
              </div>
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                취소
              </Button>
              <Button 
                type="submit" 
                className="ocean-bg ocean-bg-hover text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? "예약 처리 중..." : "예약 확정하기"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}