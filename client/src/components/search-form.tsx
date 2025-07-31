import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Globe, Calendar, Users, Search } from "lucide-react";
import type { SearchFormData } from "@/lib/types";

interface SearchFormProps {
  onSearch: (data: SearchFormData) => void;
  loading?: boolean;
}

export function SearchForm({ onSearch, loading = false }: SearchFormProps) {
  const [formData, setFormData] = useState<SearchFormData>({
    departurePort: "all",
    destination: "all",
    departureDate: "",
    passengers: 2,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(formData);
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 max-w-5xl mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">출발지</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Select 
                value={formData.departurePort} 
                onValueChange={(value) => setFormData({ ...formData, departurePort: value })}
              >
                <SelectTrigger className="pl-10">
                  <SelectValue placeholder="출발지 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">선택없음 (전체)</SelectItem>
                  <SelectItem value="서울/인천">서울/인천</SelectItem>
                  <SelectItem value="부산">부산</SelectItem>
                  <SelectItem value="제주">제주</SelectItem>
                  <SelectItem value="싱가포르">싱가포르</SelectItem>
                  <SelectItem value="홍콩">홍콩</SelectItem>
                  <SelectItem value="상하이">상하이</SelectItem>
                  <SelectItem value="도쿄">도쿄</SelectItem>
                  <SelectItem value="요코하마">요코하마</SelectItem>
                  <SelectItem value="마이애미">마이애미</SelectItem>
                  <SelectItem value="로스앤젤레스">로스앤젤레스</SelectItem>
                  <SelectItem value="바르셀로나">바르셀로나</SelectItem>
                  <SelectItem value="베니스">베니스</SelectItem>
                  <SelectItem value="로마">로마</SelectItem>
                  <SelectItem value="팔마 데 마요르카">팔마 데 마요르카</SelectItem>
                  <SelectItem value="나폴리">나폴리</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">목적지</label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Select 
                value={formData.destination} 
                onValueChange={(value) => setFormData({ ...formData, destination: value })}
              >
                <SelectTrigger className="pl-10">
                  <SelectValue placeholder="목적지 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">선택없음 (전체)</SelectItem>
                  <SelectItem value="서울/인천">서울/인천</SelectItem>
                  <SelectItem value="부산">부산</SelectItem>
                  <SelectItem value="제주">제주</SelectItem>
                  <SelectItem value="싱가포르">싱가포르</SelectItem>
                  <SelectItem value="홍콩">홍콩</SelectItem>
                  <SelectItem value="상하이">상하이</SelectItem>
                  <SelectItem value="도쿄">도쿄</SelectItem>
                  <SelectItem value="요코하마">요코하마</SelectItem>
                  <SelectItem value="마이애미">마이애미</SelectItem>
                  <SelectItem value="로스앤젤레스">로스앤젤레스</SelectItem>
                  <SelectItem value="바르셀로나">바르셀로나</SelectItem>
                  <SelectItem value="베니스">베니스</SelectItem>
                  <SelectItem value="로마">로마</SelectItem>
                  <SelectItem value="팔마 데 마요르카">팔마 데 마요르카</SelectItem>
                  <SelectItem value="나폴리">나폴리</SelectItem>
                  <SelectItem value="지중해">지중해</SelectItem>
                  <SelectItem value="카리브해">카리브해</SelectItem>
                  <SelectItem value="북유럽">북유럽</SelectItem>
                  <SelectItem value="알래스카">알래스카</SelectItem>
                  <SelectItem value="동남아시아">동남아시아</SelectItem>
                  <SelectItem value="발리">발리</SelectItem>
                  <SelectItem value="방콕">방콕</SelectItem>
                  <SelectItem value="호치민">호치민</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">출발일</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                type="date" 
                className="pl-10"
                value={formData.departureDate}
                onChange={(e) => setFormData({ ...formData, departureDate: e.target.value })}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">승객</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Select 
                value={formData.passengers.toString()} 
                onValueChange={(value) => setFormData({ ...formData, passengers: parseInt(value) })}
              >
                <SelectTrigger className="pl-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1명</SelectItem>
                  <SelectItem value="2">2명</SelectItem>
                  <SelectItem value="3">3명</SelectItem>
                  <SelectItem value="4">4명+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <Button 
            type="submit" 
            className="ocean-bg ocean-bg-hover text-white font-semibold py-4 px-12 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg"
            disabled={loading}
          >
            <Search className="mr-2 h-4 w-4" />
            {loading ? "검색 중..." : "크루즈 검색하기"}
          </Button>
        </div>
      </form>
    </div>
  );
}
