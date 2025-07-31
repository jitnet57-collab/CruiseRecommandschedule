import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import Home from "@/pages/home";
import CruiseDetail from "@/pages/cruise-detail";
import Profile from "@/pages/profile";
import Bookings from "@/pages/bookings";
import NotFound from "@/pages/not-found";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";

function Router() {
  return (
    <Switch>
      {/* 관리자 라우트 - 별도 레이아웃 */}
      <Route path="/admin-login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      
      {/* 일반 사용자 라우트 */}
      <Route path="/" component={Home} />
      <Route path="/cruise/:id" component={CruiseDetail} />
      <Route path="/profile" component={Profile} />
      <Route path="/bookings" component={Bookings} />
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
          
          {/* 일반 사용자 페이지는 헤더/푸터 포함 */}
          <Route>
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">
                <Switch>
                  <Route path="/" component={Home} />
                  <Route path="/cruise/:id" component={CruiseDetail} />
                  <Route path="/profile" component={Profile} />
                  <Route path="/bookings" component={Bookings} />
                  <Route component={NotFound} />
                </Switch>
              </main>
              <Footer />
            </div>
          </Route>
        </Switch>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
