import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Ship, Facebook, Instagram, Youtube } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const { toast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast({
        title: "오류",
        description: "유효한 이메일 주소를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setSubscribing(true);
    try {
      await apiRequest("POST", "/api/newsletter", { email });
      toast({
        title: "구독 완료",
        description: "뉴스레터 구독이 완료되었습니다.",
      });
      setEmail("");
    } catch (error) {
      toast({
        title: "오류",
        description: "구독 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <>
      {/* Newsletter Section */}
      <section className="ocean-gradient py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-white">
            <h2 className="text-3xl font-bold mb-4">최신 크루즈 정보를 받아보세요</h2>
            <p className="text-xl opacity-90 mb-8">특가 정보와 새로운 여행지 소식을 가장 먼저 알려드립니다</p>
            
            <div className="max-w-md mx-auto">
              <form onSubmit={handleSubscribe} className="flex">
                <Input 
                  type="email" 
                  placeholder="이메일 주소를 입력하세요" 
                  className="flex-1 rounded-r-none border-0 focus:ring-2 focus:ring-white focus:ring-opacity-50"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Button 
                  type="submit"
                  className="bg-white text-ocean-600 rounded-l-none font-semibold hover:bg-gray-100"
                  disabled={subscribing}
                >
                  {subscribing ? "구독 중..." : "구독하기"}
                </Button>
              </form>
              <p className="text-sm opacity-75 mt-3">언제든지 구독을 취소할 수 있습니다</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-ocean-400 flex items-center">
                <Ship className="mr-2 h-6 w-6" />
                CruiseCompare
              </h3>
              <p className="text-gray-300">전 세계 크루즈 여행을 한 곳에서 비교하고 예약하세요</p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Facebook className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Instagram className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                  <Youtube className="h-5 w-5" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">크루즈 여행</h4>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">지중해 크루즈</a></li>
                <li><a href="#" className="hover:text-white transition-colors">카리브해 크루즈</a></li>
                <li><a href="#" className="hover:text-white transition-colors">북유럽 크루즈</a></li>
                <li><a href="#" className="hover:text-white transition-colors">알래스카 크루즈</a></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">크루즈선사</h4>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">로열 캐리비안</a></li>
                <li><a href="#" className="hover:text-white transition-colors">노르웨이안 크루즈</a></li>
                <li><a href="#" className="hover:text-white transition-colors">MSC 크루즈</a></li>
                <li><a href="#" className="hover:text-white transition-colors">프린세스 크루즈</a></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="text-lg font-semibold">고객 지원</h4>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">자주 묻는 질문</a></li>
                <li><a href="#" className="hover:text-white transition-colors">예약 도움말</a></li>
                <li><a href="#" className="hover:text-white transition-colors">고객센터</a></li>
                <li><a href="#" className="hover:text-white transition-colors">여행 보험</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">&copy; 2024 CruiseCompare. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">개인정보처리방침</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">이용약관</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">쿠키 정책</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
