import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { useAuth } from "@/hooks/useAuth";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import SearchResults from "@/pages/search-results";
import CruiseDetail from "@/pages/cruise-detail";
import CruiseReviews from "@/pages/cruise-reviews";
import Profile from "@/pages/profile";
import Bookings from "@/pages/bookings";
import NotFound from "@/pages/not-found";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* 관리자 라우트 - 별도 레이아웃 */}
      <Route path="/admin-login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      
      {/* 로그인 상태에 따른 라우팅 */}
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/search" component={SearchResults} />
          <Route path="/reviews/:cruiseId" component={CruiseReviews} />
        </>
      ) : (
        <>
          <Route path="/" component={() => (
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Home />
              </main>
              <Footer />
            </div>
          )} />
          <Route path="/cruise/:id" component={() => (
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <CruiseDetail />
              </main>
              <Footer />
            </div>
          )} />
          <Route path="/profile" component={() => (
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Profile />
              </main>
              <Footer />
            </div>
          )} />
          <Route path="/bookings" component={() => (
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Bookings />
              </main>
              <Footer />
            </div>
          )} />
          <Route path="/reviews/:cruiseId" component={() => (
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <CruiseReviews />
              </main>
              <Footer />
            </div>
          )} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Switch>
          {/* 관리자 페이지는 별도 레이아웃 */}
          <Route path="/admin-login" component={AdminLogin} />
          <Route path="/admin" component={() => {
            // 관리자 인증 확인
            const token = localStorage.getItem("adminToken");
            if (!token) {
              window.location.href = "/admin-login";
              return null;
            }
            return <AdminDashboard />;
          }} />
          
          {/* 일반 사용자 페이지 라우팅 */}
          <Route>
            <Router />
          </Route>
        </Switch>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
