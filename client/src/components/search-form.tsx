import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Users, MapPin, Ship, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type { SearchFormData } from "@/lib/types";
import type { Destination, CruiseLine } from "@shared/schema";

interface SearchFormProps {
  onSearch: (data: SearchFormData) => void;
}

interface FilterItem {
  id: string;
  label: string;
  type: 'departure' | 'destination' | 'date' | 'passengers' | 'cruiseline';
  value: any;
}

interface SortableFilterProps {
  item: FilterItem;
  onUpdate: (id: string, value: any) => void;
  destinations: Destination[];
  cruiseLines: CruiseLine[];
}

function SortableFilter({ item, onUpdate, destinations, cruiseLines }: SortableFilterProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleValueChange = (value: any) => {
    onUpdate(item.id, value);
  };

  const renderFilterContent = () => {
    switch (item.type) {
      case 'cruiseline':
        return (
          <div className="flex items-center space-x-1">
            <Ship className="h-3 w-3 text-gray-500" />
            <Select value={item.value || ""} onValueChange={handleValueChange}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue placeholder="크루즈선사 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">모든 크루즈선사</SelectItem>
                {cruiseLines.map((cruiseLine) => (
                  <SelectItem key={cruiseLine.id} value={cruiseLine.id}>
                    {cruiseLine.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'departure':
        return (
          <div className="flex items-center space-x-1">
            <MapPin className="h-3 w-3 text-gray-500" />
            <Select value={item.value || ""} onValueChange={handleValueChange}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue placeholder="지역 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">모든 지역</SelectItem>
                {destinations.map((destination) => (
                  <SelectItem key={destination.id} value={destination.name}>
                    {destination.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'destination':
        return (
          <div className="flex items-center space-x-1">
            <Ship className="h-3 w-3 text-gray-500" />
            <Select value={item.value || ""} onValueChange={handleValueChange}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue placeholder="출발항구 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">모든 출발항구</SelectItem>
                <SelectItem value="싱가포르">싱가포르</SelectItem>
                <SelectItem value="홍콩">홍콩</SelectItem>
                <SelectItem value="상하이">상하이</SelectItem>
                <SelectItem value="도쿄">도쿄</SelectItem>
                <SelectItem value="로마">로마</SelectItem>
                <SelectItem value="마이애미">마이애미</SelectItem>
                <SelectItem value="시애틀">시애틀</SelectItem>
                <SelectItem value="코펜하겐">코펜하겐</SelectItem>
                <SelectItem value="발리">발리</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );

      case 'date':
        return (
          <div className="flex items-center space-x-1">
            <CalendarIcon className="h-3 w-3 text-gray-500" />
            <Input
              type="date"
              value={item.value || ""}
              onChange={(e) => handleValueChange(e.target.value)}
              className="w-full h-8 text-xs"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        );

      case 'passengers':
        return (
          <div className="flex items-center space-x-1">
            <Users className="h-3 w-3 text-gray-500" />
            <Select value={item.value?.toString() || ""} onValueChange={(value) => handleValueChange(parseInt(value))}>
              <SelectTrigger className="w-full h-8 text-xs">
                <SelectValue placeholder="승객 수" />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num}명
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border p-3 shadow-sm transition-colors ${
        isDragging 
          ? 'bg-orange-100 border-orange-300 shadow-lg' 
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-gray-700">{item.label}</span>
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-0.5 text-gray-400 hover:text-gray-600"
        >
          <GripVertical className="h-3 w-3" />
        </div>
      </div>
      {renderFilterContent()}
    </div>
  );
}

export function SearchForm({ onSearch }: SearchFormProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterItem[]>([
    { id: 'cruiseline', label: '크루즈선사', type: 'cruiseline', value: 'all' },
    { id: 'departure', label: '지역', type: 'departure', value: 'all' },
    { id: 'destination', label: '출발항구', type: 'destination', value: 'all' },
    { id: 'date', label: '출발일', type: 'date', value: '' },
    { id: 'passengers', label: '승객', type: 'passengers', value: 2 },
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch destinations
  const { data: destinations = [] } = useQuery<Destination[]>({
    queryKey: ["/api/destinations"],
  });

  // Fetch cruise lines
  const { data: cruiseLines = [] } = useQuery<CruiseLine[]>({
    queryKey: ["/api/cruise-lines"],
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setFilters((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const updateFilter = (id: string, value: any) => {
    setFilters(prev => prev.map(filter => 
      filter.id === id ? { ...filter, value } : filter
    ));
  };

  const handleSearch = () => {
    console.log('🔍 SearchForm filters before search:', filters);
    console.log('🔍 SearchForm query before search:', searchQuery);
    
    const searchData: SearchFormData = {
      query: searchQuery,
      cruiseLineId: filters.find(f => f.id === 'cruiseline')?.value === 'all' ? '' : filters.find(f => f.id === 'cruiseline')?.value || '',
      departurePort: filters.find(f => f.id === 'departure')?.value === 'all' ? '' : filters.find(f => f.id === 'departure')?.value || '',
      destination: filters.find(f => f.id === 'destination')?.value === 'all' ? '' : filters.find(f => f.id === 'destination')?.value || '',
      departureDate: filters.find(f => f.id === 'date')?.value || '',
      passengers: filters.find(f => f.id === 'passengers')?.value || 2,
    };
    
    console.log('🔍 SearchForm search data being sent:', searchData);
    onSearch(searchData);
  };

  return (
    <Card className="w-full max-w-6xl mx-auto bg-white/95 backdrop-blur-sm shadow-xl">
      <CardContent className="p-8">
        {/* Main Search Bar */}
        <div className="mb-8">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="어디로 크루즈 여행을 떠나고 싶으신가요?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 text-lg"
              />
            </div>
            <Button 
              onClick={handleSearch}
              className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white"
            >
              검색
            </Button>
          </div>
        </div>



        {/* Draggable Filters */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">검색 필터</h3>
          
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={filters.map(f => f.id)} strategy={verticalListSortingStrategy}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {filters.map((filter) => (
                  <SortableFilter
                    key={filter.id}
                    item={filter}
                    onUpdate={updateFilter}
                    destinations={destinations}
                    cruiseLines={cruiseLines}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>


      </CardContent>
    </Card>
  );
}