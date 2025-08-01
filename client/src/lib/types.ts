export interface SearchFormData {
  query?: string;
  cruiseLineId?: string;
  departurePort: string;
  destination: string;
  departureDate: string;
  passengers: number;
}

export interface FilterState {
  priceRange: string[];
  duration: string[];
  cruiseLines: string[];
}

export interface SortOption {
  value: string;
  label: string;
}

export const SORT_OPTIONS: SortOption[] = [
  { value: "recommended", label: "추천순" },
  { value: "price_asc", label: "가격 낮은순" },
  { value: "price_desc", label: "가격 높은순" },
  { value: "rating", label: "평점순" },
  { value: "platform", label: "플랫폼별" },
  { value: "cruise_line", label: "선사별" },
];

export const PRICE_RANGES = [
  { value: "0-1000000", label: "100만원 미만" },
  { value: "1000000-3000000", label: "100-300만원" },
  { value: "3000000-5000000", label: "300-500만원" },
  { value: "5000000-999999999", label: "500만원 이상" },
];

export const DURATION_OPTIONS = [
  { value: "3-5", label: "3-5일" },
  { value: "7-10", label: "7-10일" },
  { value: "10-999", label: "10일 이상" },
];
