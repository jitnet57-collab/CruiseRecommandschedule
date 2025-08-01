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
  type: 'departure' | 'destination' | 'date' | 'passengers';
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
      case 'departure':
        return (
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <Select value={item.value || ""} onValueChange={handleValueChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="출발지 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">모든 출발지</SelectItem>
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
          <div className="flex items-center space-x-2">
            <Ship className="h-4 w-4 text-gray-500" />
            <Select value={item.value || ""} onValueChange={handleValueChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="목적지 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">모든 목적지</SelectItem>
                <SelectItem value="부산">부산</SelectItem>
                <SelectItem value="인천">인천</SelectItem>
                <SelectItem value="서울">서울</SelectItem>
                <SelectItem value="제주">제주</SelectItem>
                <SelectItem value="싱가포르">싱가포르</SelectItem>
                <SelectItem value="홍콩">홍콩</SelectItem>
                <SelectItem value="상하이">상하이</SelectItem>
                <SelectItem value="도쿄">도쿄</SelectItem>
                <SelectItem value="요코하마">요코하마</SelectItem>
                <SelectItem value="오키나와">오키나와</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );

      case 'date':
        return (
          <div className="flex items-center space-x-2">
            <CalendarIcon className="h-4 w-4 text-gray-500" />
            <Input
              type="date"
              value={item.value || ""}
              onChange={(e) => handleValueChange(e.target.value)}
              className="w-full"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        );

      case 'passengers':
        return (
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4 text-gray-500" />
            <Select value={item.value?.toString() || ""} onValueChange={(value) => handleValueChange(parseInt(value))}>
              <SelectTrigger className="w-full">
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
      className={`rounded-lg border p-4 shadow-sm transition-colors ${
        isDragging 
          ? 'bg-orange-100 border-orange-300 shadow-lg' 
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{item.label}</span>
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 text-gray-400 hover:text-gray-600"
        >
          <GripVertical className="h-4 w-4" />
        </div>
      </div>
      {renderFilterContent()}
    </div>
  );
}

export function SearchForm({ onSearch }: SearchFormProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterItem[]>([
    { id: 'departure', label: '출발지', type: 'departure', value: 'all' },
    { id: 'destination', label: '목적지', type: 'destination', value: 'all' },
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
    const searchData: SearchFormData = {
      query: searchQuery,
      departurePort: filters.find(f => f.id === 'departure')?.value === 'all' ? '' : filters.find(f => f.id === 'departure')?.value || '',
      destination: filters.find(f => f.id === 'destination')?.value === 'all' ? '' : filters.find(f => f.id === 'destination')?.value || '',
      departureDate: filters.find(f => f.id === 'date')?.value || '',
      passengers: filters.find(f => f.id === 'passengers')?.value || 2,
    };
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

        {/* Quick Popular Search Tags */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">인기 검색</h4>
          <div className="flex flex-wrap gap-2">
            {[
              "지중해",
              "아시아", 
              "카리브해",
              "북유럽",
              "알래스카"
            ].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearchQuery(tag);
                  const updatedFilters = filters.map(f => 
                    f.id === 'destination' ? { ...f, value: tag } : f
                  );
                  setFilters(updatedFilters);
                }}
                className="px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
              >
                {tag} 크루즈
              </button>
            ))}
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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