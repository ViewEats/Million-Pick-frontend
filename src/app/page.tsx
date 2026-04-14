"use client";

import { useState, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { RestaurantInfo } from "@/types";
import RestaurantCard from "@/components/RestaurantCard";
import SearchBar from "@/components/SearchBar";

const KakaoMap = dynamic(() => import("@/components/KakaoMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
      <p className="text-gray-400 text-sm">지도 로딩 중...</p>
    </div>
  ),
});

export default function Home() {
  const [restaurants, setRestaurants] = useState<RestaurantInfo[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<RestaurantInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchRestaurants = async (query: string) => {
    setIsLoading(true);
    setError(null);
    setSelectedRestaurant(null);
    try {
      const res = await fetch(
        `/api/restaurants?query=${encodeURIComponent(query)}&maxResults=15`
      );
      if (!res.ok) throw new Error("데이터를 불러오지 못했습니다.");
      const data = await res.json();
      setRestaurants(data.restaurants);
    } catch (err) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants("");
  }, []);

  const handleSearch = async (query: string) => {
    if (!query) {
      setHasSearched(false);
      setRestaurants([]);
      setSelectedRestaurant(null);
      setError(null);
      return;
    }
    setHasSearched(true);
    setRestaurants([]);
    await fetchRestaurants(query);
  };

  const handleMarkerClick = useCallback((restaurant: RestaurantInfo) => {
    setSelectedRestaurant(restaurant);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <div className="max-w-screen-2xl mx-auto flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍽️</span>
            <h1 className="text-xl font-bold text-orange-500">ViewEats</h1>
          </div>
          <p className="text-xs text-gray-400 hidden sm:block">
            100만 조회수 이상 유튜브 맛집을 지도에서 찾아보세요
          </p>
        </div>
      </header>

      {/* Search */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 shrink-0">
        <div className="max-w-screen-2xl mx-auto">
          <SearchBar onSearch={handleSearch} isLoading={isLoading} hasSearched={hasSearched} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden max-w-screen-2xl w-full mx-auto">
        {/* Sidebar */}
        <aside className="w-80 shrink-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">
              {isLoading
                ? "검색 중..."
                : hasSearched
                ? `맛집 ${restaurants.length}곳`
                : "검색 결과"}
            </h2>
            {restaurants.length > 0 && (
              <span className="text-xs text-orange-500 font-medium">
                100만+ 조회
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {isLoading && (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-gray-100 overflow-hidden animate-pulse"
                  >
                    <div className="h-36 bg-gray-200" />
                    <div className="p-3 space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 rounded-xl text-red-600 text-sm">
                {error}
              </div>
            )}

            {!isLoading && !error && hasSearched && restaurants.length === 0 && (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <span className="text-4xl mb-2">😔</span>
                <p className="text-sm">위치를 찾을 수 있는 맛집이 없어요</p>
                <p className="text-xs mt-1">다른 검색어를 시도해보세요</p>
              </div>
            )}

            {!isLoading && !hasSearched && restaurants.length === 0 && (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <span className="text-4xl mb-2">🔍</span>
                <p className="text-sm">맛집을 검색해보세요</p>
                <p className="text-xs mt-1">100만 조회수 이상 영상을 분석합니다</p>
              </div>
            )}

            {restaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.videoId}
                restaurant={restaurant}
                isSelected={selectedRestaurant?.videoId === restaurant.videoId}
                onClick={() => setSelectedRestaurant(restaurant)}
              />
            ))}
          </div>
        </aside>

        {/* Map */}
        <main className="flex-1 p-4">
          <KakaoMap
            restaurants={restaurants}
            selectedRestaurant={selectedRestaurant}
            onMarkerClick={handleMarkerClick}
          />
        </main>
      </div>
    </div>
  );
}
