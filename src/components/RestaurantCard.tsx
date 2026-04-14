"use client";

import { RestaurantInfo } from "@/types";

interface RestaurantCardProps {
  restaurant: RestaurantInfo;
  isSelected: boolean;
  onClick: () => void;
}

function formatViewCount(count: number): string {
  if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(1)}억`;
  if (count >= 10_000) return `${(count / 10_000).toFixed(0)}만`;
  return count.toLocaleString();
}

export default function RestaurantCard({
  restaurant,
  isSelected,
  onClick,
}: RestaurantCardProps) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-xl overflow-hidden border transition-all duration-200 hover:shadow-md ${
        isSelected
          ? "border-orange-400 shadow-orange-100 shadow-md bg-orange-50"
          : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="relative">
        <img
          src={restaurant.thumbnail}
          alt={restaurant.name}
          className="w-full h-36 object-cover"
        />
        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded-full">
          👁 {formatViewCount(restaurant.viewCount)} 조회
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">
          {restaurant.name}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
          📍 {restaurant.address}
        </p>
        <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
          {restaurant.videoTitle}
        </p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-400">{restaurant.channelTitle}</span>
          <a
            href={restaurant.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-red-500 hover:text-red-600 font-medium"
          >
            ▶ YouTube
          </a>
        </div>
      </div>
    </div>
  );
}
