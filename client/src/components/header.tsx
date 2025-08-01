import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Ship, Menu, Heart, User, LogOut, Settings, LogIn, UserCog, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export function Header() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        toast({
          title: "로그아웃 완료",
          description: "성공적으로 로그아웃되었습니다.",
        });
        window.location.reload();
      } else {
        toast({
          title: "로그아웃 실패",
          description: "로그아웃 처리 중 오류가 발생했습니다.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "로그아웃 오류",
        description: "로그아웃 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    }
  };

  const navigation = [
    { name: "홈", href: "/" },
    { name: "크루즈 검색", href: "/" },
    { name: "인기 노선", href: "/" },
    { name: "크루즈선사", href: "/" },
  ];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0">
              <div className="flex flex-col items-start">
                <h1 className="text-2xl font-bold ocean-text flex items-center">
                  <Ship className="mr-2 h-7 w-7" />
                  CruiseCompare
                </h1>
                <p className="text-sm text-gray-600 ml-9">크루즈마켓</p>
              </div>
            </Link>
            <nav className="hidden md:ml-10 md:flex space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    location === item.href
                      ? "ocean-text"
                      : "text-gray-700 hover:text-ocean-600"
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="text-gray-700 hover:text-ocean-600">
              <Heart className="h-5 w-5" />
            </Button>
            
            {/* 관리자 로그인 버튼 - 항상 표시 */}
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => window.location.href = '/admin-login'}
              className="text-gray-700 hover:text-red-600"
              title="관리자 로그인"
            >
              <Shield className="h-5 w-5" />
            </Button>

            {/* 회원 로그인 버튼 */}
            {!isAuthenticated && !isLoading && (
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => window.location.href = '/api/login'}
                className="text-gray-700 hover:text-ocean-600"
                title="회원 로그인"
              >
                <LogIn className="h-5 w-5" />
              </Button>
            )}
            
            {/* User Management - Only show when logged in */}
            {isLoading ? (
              <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="text-gray-700 hover:text-ocean-600"
                    title="회원 관리"
                  >
                    <UserCog className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex flex-col space-y-1 p-2">
                    <p className="text-sm font-medium leading-none">
                      {(user as any)?.firstName || (user as any)?.email}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {(user as any)?.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <Link href="/profile">
                    <DropdownMenuItem>
                      <Settings className="mr-2 h-4 w-4" />
                      <span>회원 정보 관리</span>
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/bookings">
                    <DropdownMenuItem>
                      <User className="mr-2 h-4 w-4" />
                      <span>예약 내역</span>
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>로그아웃</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col space-y-4 mt-6">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="text-lg font-medium text-gray-700 hover:text-ocean-600 transition-colors"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.name}
                    </Link>
                  ))}
                </nav>
                
                <div className="px-4 py-6 space-y-2 border-t mt-6">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full justify-start text-gray-700 hover:text-ocean-600"
                  >
                    <Heart className="mr-3 h-4 w-4" />
                    찜한 상품
                  </Button>
                  
                  {/* 관리자 로그인 - 모바일 */}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full justify-start text-gray-700 hover:text-red-600"
                    onClick={() => {
                      window.location.href = '/admin-login';
                      setIsOpen(false);
                    }}
                  >
                    <Shield className="mr-3 h-4 w-4" />
                    관리자 로그인
                  </Button>
                  
                  {!isAuthenticated ? (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full justify-start text-gray-700 hover:text-ocean-600"
                      onClick={() => {
                        window.location.href = '/api/login';
                        setIsOpen(false);
                      }}
                    >
                      <LogIn className="mr-3 h-4 w-4" />
                      회원 로그인
                    </Button>
                  ) : (
                    <div className="space-y-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full justify-start text-gray-700 hover:text-ocean-600"
                        onClick={() => {
                          window.location.href = '/profile';
                          setIsOpen(false);
                        }}
                      >
                        <Settings className="mr-3 h-4 w-4" />
                        회원 설정
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full justify-start text-gray-700 hover:text-ocean-600"
                        onClick={() => {
                          window.location.href = '/bookings';
                          setIsOpen(false);
                        }}
                      >
                        <User className="mr-3 h-4 w-4" />
                        예약 내역
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full justify-start text-red-600 hover:text-red-700"
                        onClick={() => {
                          window.location.href = '/api/logout';
                          setIsOpen(false);
                        }}
                      >
                        <LogOut className="mr-3 h-4 w-4" />
                        로그아웃
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
