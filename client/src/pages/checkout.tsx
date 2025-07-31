import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CreditCard } from 'lucide-react';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface CheckoutFormProps {
  cruise: any;
  bookingDetails: any;
}

const CheckoutForm = ({ cruise, bookingDetails }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/booking-success`,
      },
    });

    if (error) {
      toast({
        title: "결제 실패",
        description: error.message,
        variant: "destructive",
      });
    } else {
      // Create booking record after successful payment
      try {
        await apiRequest("POST", "/api/bookings", {
          cruiseId: cruise.id,
          customerName: bookingDetails.name,
          customerEmail: bookingDetails.email,
          customerPhone: bookingDetails.phone,
          passengers: bookingDetails.passengers,
          totalPrice: cruise.price,
          cabinType: bookingDetails.cabinType || cruise.cabinType,
          specialRequests: bookingDetails.specialRequests || "",
        });

        toast({
          title: "결제 완료",
          description: "크루즈 예약이 성공적으로 완료되었습니다!",
        });
        setLocation('/');
      } catch (bookingError) {
        console.error('Booking creation failed:', bookingError);
        toast({
          title: "예약 저장 실패",
          description: "결제는 완료되었지만 예약 정보 저장에 실패했습니다. 고객센터에 문의해주세요.",
          variant: "destructive",
        });
      }
    }
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center space-x-2 mb-2">
          <CreditCard className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-blue-900">결제 정보</h3>
        </div>
        <PaymentElement />
      </div>
      
      <div className="flex justify-between">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => setLocation('/')}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>취소</span>
        </Button>
        <Button 
          type="submit" 
          disabled={!stripe || isProcessing}
          className="ocean-bg ocean-bg-hover text-white px-8"
        >
          {isProcessing ? '결제 처리 중...' : `₩${parseInt(cruise.price).toLocaleString()} 결제하기`}
        </Button>
      </div>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [cruise, setCruise] = useState<any>(null);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    // Get cruise and booking details from localStorage or URL params
    const storedCruise = localStorage.getItem('checkout-cruise');
    const storedBooking = localStorage.getItem('checkout-booking');
    
    if (!storedCruise || !storedBooking) {
      setLocation('/');
      return;
    }

    const cruiseData = JSON.parse(storedCruise);
    const bookingData = JSON.parse(storedBooking);
    
    setCruise(cruiseData);
    setBookingDetails(bookingData);

    // Create PaymentIntent as soon as the page loads
    apiRequest("POST", "/api/create-payment-intent", { 
      amount: parseInt(cruiseData.price),
      cruiseId: cruiseData.id,
      customerEmail: bookingData.email
    })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch((error) => {
        console.error('Payment intent creation failed:', error);
        setLocation('/');
      });
  }, [setLocation]);

  if (!cruise || !clientSecret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl ocean-text">예약 요약</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-bold text-lg">{cruise.name}</h3>
                <p className="text-gray-600">{cruise.route}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">출발일:</span>
                  <p className="font-medium">{new Date(cruise.departureDate).toLocaleDateString('ko-KR')}</p>
                </div>
                <div>
                  <span className="text-gray-500">기간:</span>
                  <p className="font-medium">{cruise.duration}박 {cruise.duration + 1}일</p>
                </div>
                <div>
                  <span className="text-gray-500">승객:</span>
                  <p className="font-medium">{bookingDetails.passengers}명</p>
                </div>
                <div>
                  <span className="text-gray-500">객실:</span>
                  <p className="font-medium">{cruise.cabinType}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">총 결제 금액</span>
                  <span className="text-2xl font-bold ocean-text">
                    ₩{parseInt(cruise.price).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded text-sm">
                <p className="font-medium mb-1">예약자 정보</p>
                <p>{bookingDetails.name}</p>
                <p>{bookingDetails.email}</p>
                <p>{bookingDetails.phone}</p>
              </div>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl ocean-text">결제 정보</CardTitle>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm cruise={cruise} bookingDetails={bookingDetails} />
              </Elements>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}