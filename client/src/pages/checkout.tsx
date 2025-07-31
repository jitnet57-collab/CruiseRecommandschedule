import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLocation } from "wouter";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface CheckoutFormProps {
  bookingData: any;
  amount: number;
  onSuccess: () => void;
}

const CheckoutForm = ({ bookingData, amount, onSuccess }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/payment-success",
        },
        redirect: "if_required"
      });

      if (error) {
        toast({
          title: "결제 실패",
          description: error.message,
          variant: "destructive",
        });
      } else {
        // Payment succeeded
        toast({
          title: "결제 완료",
          description: "크루즈 예약이 성공적으로 완료되었습니다!",
        });
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "결제 오류",
        description: "결제 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>결제 정보</CardTitle>
          <CardDescription>안전한 결제를 위해 카드 정보를 입력해주세요</CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentElement />
        </CardContent>
      </Card>

      <Button 
        type="submit" 
        className="w-full ocean-bg ocean-bg-hover text-white font-semibold py-3"
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? "결제 진행 중..." : `₩${amount.toLocaleString()} 결제하기`}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [bookingData, setBookingData] = useState<any>(null);
  const [amount, setAmount] = useState(0);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Get booking data from URL params or localStorage
    const urlParams = new URLSearchParams(window.location.search);
    const bookingDataStr = urlParams.get('booking') || localStorage.getItem('pendingBooking');
    
    if (bookingDataStr) {
      try {
        const data = JSON.parse(bookingDataStr);
        setBookingData(data);
        setAmount(parseFloat(data.totalPrice));

        // Create PaymentIntent
        apiRequest("POST", "/api/create-payment-intent", { 
          amount: parseFloat(data.totalPrice),
          bookingData: data 
        })
          .then((res) => res.json())
          .then((data) => {
            setClientSecret(data.clientSecret);
          })
          .catch((error) => {
            console.error("Payment intent creation failed:", error);
          });
      } catch (error) {
        console.error("Invalid booking data:", error);
        setLocation("/");
      }
    } else {
      setLocation("/");
    }
  }, [setLocation]);

  const handlePaymentSuccess = async () => {
    try {
      // Create the actual booking
      await apiRequest("POST", "/api/bookings", bookingData);
      
      // Clear pending booking
      localStorage.removeItem('pendingBooking');
      
      // Redirect to success page
      setLocation("/payment-success");
    } catch (error) {
      console.error("Booking creation failed:", error);
    }
  };

  if (!clientSecret || !bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-ocean-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">결제 정보를 준비하고 있습니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>예약 정보 확인</CardTitle>
                <CardDescription>결제 전 예약 내용을 확인해주세요</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{bookingData.cruise?.name}</h3>
                  <p className="text-gray-600">{bookingData.cruise?.cruiseLine?.name}</p>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>여행 기간:</span>
                    <span>{bookingData.cruise?.duration}일</span>
                  </div>
                  <div className="flex justify-between">
                    <span>승객 수:</span>
                    <span>{bookingData.passengers}명</span>
                  </div>
                  <div className="flex justify-between">
                    <span>객실 타입:</span>
                    <span>{bookingData.cruise?.cabinType}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>예약자:</span>
                    <span>{bookingData.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>이메일:</span>
                    <span>{bookingData.customerEmail}</span>
                  </div>
                  {bookingData.customerPhone && (
                    <div className="flex justify-between">
                      <span>전화번호:</span>
                      <span>{bookingData.customerPhone}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-lg">
                  <span>총 결제 금액:</span>
                  <span className="text-ocean-600">₩{amount.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm 
                bookingData={bookingData}
                amount={amount}
                onSuccess={handlePaymentSuccess}
              />
            </Elements>
          </div>
        </div>
      </div>
    </div>
  );
}