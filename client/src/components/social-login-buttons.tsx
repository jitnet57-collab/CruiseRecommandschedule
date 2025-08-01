import { Button } from "@/components/ui/button";
import { FaFacebookF, FaGoogle } from "react-icons/fa";
import { RiKakaoTalkFill } from "react-icons/ri";
import { SiNaver } from "react-icons/si";

interface SocialLoginButtonsProps {
  className?: string;
}

export function SocialLoginButtons({ className }: SocialLoginButtonsProps) {
  const handleSocialLogin = (provider: string) => {
    window.location.href = `/auth/${provider}`;
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="text-center text-sm text-muted-foreground mb-4">
        소셜 계정으로 간편 로그인
      </div>
      
      {/* Google 로그인 */}
      <Button
        onClick={() => handleSocialLogin('google')}
        variant="outline"
        className="w-full justify-start gap-3 h-12 border-2 hover:border-red-300 hover:bg-red-50"
      >
        <FaGoogle className="w-5 h-5 text-red-500" />
        <span className="flex-1 text-left">Google로 계속하기</span>
      </Button>

      {/* Facebook 로그인 */}
      <Button
        onClick={() => handleSocialLogin('facebook')}
        variant="outline"
        className="w-full justify-start gap-3 h-12 border-2 hover:border-blue-300 hover:bg-blue-50"
      >
        <FaFacebookF className="w-5 h-5 text-blue-600" />
        <span className="flex-1 text-left">Facebook으로 계속하기</span>
      </Button>

      {/* 카카오 로그인 */}
      <Button
        onClick={() => handleSocialLogin('kakao')}
        className="w-full justify-start gap-3 h-12 bg-yellow-400 hover:bg-yellow-500 text-gray-900 border-0"
      >
        <RiKakaoTalkFill className="w-5 h-5" />
        <span className="flex-1 text-left">카카오로 계속하기</span>
      </Button>

      {/* 네이버 로그인 */}
      <Button
        onClick={() => handleSocialLogin('naver')}
        className="w-full justify-start gap-3 h-12 bg-green-500 hover:bg-green-600 text-white border-0"
      >
        <SiNaver className="w-5 h-5" />
        <span className="flex-1 text-left">네이버로 계속하기</span>
      </Button>
    </div>
  );
}