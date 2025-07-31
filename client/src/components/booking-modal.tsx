import { useState } from "react";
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
    },
  });

  const passengers = watch("passengers");

  const formatPrice = (price: string) => {
    return `₩${parseInt(price).toLocaleString()}`;
  };

  const calculateTotal = () => {
    if (!cruise || !passengers) return 0;
    return parseInt(cruise.price) * passengers;
  };

  const onSubmit = async (data: BookingFormData) => {
    if (!cruise) return;

    setIsSubmitting(true);
    try {
      // Store booking data for checkout
      const cruiseData = {
        id: cruise.id,
        name: cruise.name,
        route: cruise.route,
        price: calculateTotal().toString(),
        duration: cruise.duration,
        departureDate: cruise.departureDate,
        cabinType: cruise.cabinType,
      };

      const bookingData = {
        name: data.customerName,
        email: data.customerEmail,
        phone: data.customerPhone,
        passengers: data.passengers,
        cabinType: cruise.cabinType,
        specialRequests: data.specialRequests || "",
      };

      // Store in localStorage for checkout page
      localStorage.setItem('checkout-cruise', JSON.stringify(cruiseData));
      localStorage.setItem('checkout-booking', JSON.stringify(bookingData));
      
      // Navigate to checkout
      window.location.href = '/checkout';
      
      onClose();
    } catch (error) {
      toast({
        title: "오류 발생",
        description: "결제 페이지로 이동 중 오류가 발생했습니다.",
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
                {isSubmitting ? "결제 페이지로 이동 중..." : "결제하기"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}