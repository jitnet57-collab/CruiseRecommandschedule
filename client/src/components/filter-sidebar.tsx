import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { FilterState } from "@/lib/types";
import { PRICE_RANGES, DURATION_OPTIONS } from "@/lib/types";
import type { CruiseLine } from "@shared/schema";

interface FilterSidebarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  cruiseLines: CruiseLine[];
}

export function FilterSidebar({ filters, onFiltersChange, cruiseLines }: FilterSidebarProps) {
  const handleFilterChange = (category: keyof FilterState, value: string, checked: boolean) => {
    const currentValues = filters[category];
    const newValues = checked 
      ? [...currentValues, value]
      : currentValues.filter(v => v !== value);
    
    onFiltersChange({
      ...filters,
      [category]: newValues
    });
  };

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900">필터</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Price Range */}
        <div>
          <h4 className="font-medium text-gray-700 mb-3">가격대</h4>
          <div className="space-y-2">
            {PRICE_RANGES.map((range) => (
              <div key={range.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`price-${range.value}`}
                  checked={filters.priceRange.includes(range.value)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('priceRange', range.value, checked as boolean)
                  }
                />
                <Label htmlFor={`price-${range.value}`} className="text-sm text-gray-600">
                  {range.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div>
          <h4 className="font-medium text-gray-700 mb-3">여행 기간</h4>
          <div className="space-y-2">
            {DURATION_OPTIONS.map((duration) => (
              <div key={duration.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`duration-${duration.value}`}
                  checked={filters.duration.includes(duration.value)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('duration', duration.value, checked as boolean)
                  }
                />
                <Label htmlFor={`duration-${duration.value}`} className="text-sm text-gray-600">
                  {duration.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Cruise Lines */}
        <div>
          <h4 className="font-medium text-gray-700 mb-3">크루즈선사</h4>
          <div className="space-y-2">
            {cruiseLines.map((cruiseLine) => (
              <div key={cruiseLine.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`cruise-line-${cruiseLine.id}`}
                  checked={filters.cruiseLines.includes(cruiseLine.id)}
                  onCheckedChange={(checked) => 
                    handleFilterChange('cruiseLines', cruiseLine.id, checked as boolean)
                  }
                />
                <Label htmlFor={`cruise-line-${cruiseLine.id}`} className="text-sm text-gray-600">
                  {cruiseLine.name}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
