import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Mail, Phone, Calendar, MapPin } from "lucide-react";

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <CardTitle className="text-2xl text-green-700">
              결제가 완료되었습니다!
            </CardTitle>
            <p className="text-gray-600 mt-2">
              크루즈 예약이 성공적으로 완료되었습니다.
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-semibold text-green-800 mb-2">다음 단계</h3>
              <div className="space-y-2 text-sm text-green-700">
                <div className="flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  예약 확인서가 이메일로 발송됩니다
                </div>
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-2" />
                  2-3일 내 상담사가 상세 일정을 안내드립니다
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  출항 7일 전 최종 안내사항을 받으실 수 있습니다
                </div>
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  집결 장소 및 시간은 별도 안내드립니다
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-800 mb-2">고객 지원</h3>
              <p className="text-sm text-blue-700">
                문의사항이 있으시면 고객센터(1588-1234) 또는 
                이메일(support@cruisemarket.kr)로 연락해주세요.
              </p>
            </div>

            <div className="flex space-x-4">
              <Button asChild className="flex-1 ocean-bg ocean-bg-hover text-white">
                <Link href="/">
                  홈으로 돌아가기
                </Link>
              </Button>
              <Button asChild variant="outline" className="flex-1">
                <Link href="/my-bookings">
                  예약 내역 보기
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}