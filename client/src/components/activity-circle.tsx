import { useState, useEffect } from "react";

interface ActivityCircleProps {
  className: string;
  activities: string[];
  gradientColors: string;
  glowColor: string;
  delay: number;
  duration: number;
  hasBubbles?: boolean;
  onClick?: () => void;
}

export function ActivityCircle({ className, activities, gradientColors, glowColor, delay, duration, onClick }: ActivityCircleProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activities.length);
    }, 3000); // 3초마다 이미지 변경

    return () => clearInterval(interval);
  }, [activities.length]);

  return (
    <div 
      className={`${className} opacity-90 shadow-2xl relative overflow-hidden rounded-full`}
      style={{ 
        filter: `drop-shadow(0 0 20px ${glowColor})`
      }}
      onClick={onClick}
    >
      {/* Background Gradient - 더 얇게 */}
      <div className={`absolute inset-0 bg-gradient-to-r ${gradientColors} rounded-full opacity-40`}></div>
      
      {/* Activity Image - 더 선명하게 */}
      <div className="absolute inset-1 rounded-full overflow-hidden">
        <div 
          className="w-full h-full bg-cover bg-center transition-all duration-1000 ease-in-out"
          style={{
            backgroundImage: `url('${activities[currentIndex]}')`,
            filter: 'brightness(1.1) contrast(1.1) saturate(1.2)'
          }}
        ></div>
        {/* 이미지 위 투명 오버레이 제거하여 선명도 향상 */}
      </div>
      
      {/* Inner Border - 더 선명한 테두리 */}
      <div className="absolute inset-0 border-3 border-white/60 rounded-full"></div>
    </div>
  );
}