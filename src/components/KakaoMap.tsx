"use client";

import { useEffect, useRef, useState } from "react";
import { RestaurantInfo } from "@/types";

declare global {
  interface Window {
    kakao: {
      maps: {
        load: (callback: () => void) => void;
        Map: new (
          container: HTMLElement,
          options: { center: InstanceType<typeof window.kakao.maps.LatLng>; level: number }
        ) => KakaoMapInstance;
        LatLng: new (lat: number, lng: number) => KakaoLatLng;
        Marker: new (options: {
          position: KakaoLatLng;
          map?: KakaoMapInstance;
        }) => KakaoMarker;
        InfoWindow: new (options: { content: string; removable?: boolean }) => KakaoInfoWindow;
        event: {
          addListener: (target: unknown, type: string, handler: () => void) => void;
        };
      };
    };
  }
}

interface KakaoLatLng {
  getLat: () => number;
  getLng: () => number;
}

interface KakaoMapInstance {
  setCenter: (latlng: KakaoLatLng) => void;
  setLevel: (level: number) => void;
}

interface KakaoMarker {
  setMap: (map: KakaoMapInstance | null) => void;
  getPosition: () => KakaoLatLng;
}

interface KakaoInfoWindow {
  open: (map: KakaoMapInstance, marker: KakaoMarker) => void;
  close: () => void;
}

interface KakaoMapProps {
  restaurants: RestaurantInfo[];
  selectedRestaurant: RestaurantInfo | null;
  onMarkerClick: (restaurant: RestaurantInfo) => void;
}

export default function KakaoMap({
  restaurants,
  selectedRestaurant,
  onMarkerClick,
}: KakaoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<KakaoMapInstance | null>(null);
  const markersRef = useRef<KakaoMarker[]>([]);
  const infoWindowRef = useRef<KakaoInfoWindow | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY}&autoload=false`;
    script.async = true;
    document.head.appendChild(script);

    script.onload = () => {
      window.kakao.maps.load(() => {
        if (!mapRef.current) return;
        const center = new window.kakao.maps.LatLng(37.5665, 126.978);
        const map = new window.kakao.maps.Map(mapRef.current, {
          center,
          level: 7,
        });
        mapInstanceRef.current = map;
        setIsLoaded(true);
      });
    };

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];
    if (infoWindowRef.current) infoWindowRef.current.close();

    // Add new markers
    restaurants.forEach((restaurant) => {
      if (!restaurant.lat || !restaurant.lng) return;
      const position = new window.kakao.maps.LatLng(
        restaurant.lat,
        restaurant.lng
      );
      const marker = new window.kakao.maps.Marker({
        position,
        map: mapInstanceRef.current!,
      });

      const infoContent = `
        <div style="padding:10px;max-width:220px;font-family:sans-serif;">
          <img src="${restaurant.thumbnail}" alt="${restaurant.name}"
               style="width:100%;border-radius:6px;margin-bottom:8px;" />
          <strong style="font-size:13px;">${restaurant.name}</strong><br/>
          <span style="font-size:11px;color:#666;">${restaurant.address}</span><br/>
          <span style="font-size:11px;color:#e74c3c;">👁 ${(restaurant.viewCount / 10000).toFixed(0)}만 조회</span><br/>
          <a href="${restaurant.videoUrl}" target="_blank"
             style="font-size:11px;color:#3498db;">▶ 영상 보기</a>
        </div>
      `;

      window.kakao.maps.event.addListener(marker, "click", () => {
        if (infoWindowRef.current) infoWindowRef.current.close();
        const infoWindow = new window.kakao.maps.InfoWindow({
          content: infoContent,
          removable: true,
        });
        infoWindow.open(mapInstanceRef.current!, marker);
        infoWindowRef.current = infoWindow;
        onMarkerClick(restaurant);
      });

      markersRef.current.push(marker);
    });
  }, [isLoaded, restaurants, onMarkerClick]);

  // Pan to selected restaurant
  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current || !selectedRestaurant) return;
    if (!selectedRestaurant.lat || !selectedRestaurant.lng) return;

    const position = new window.kakao.maps.LatLng(
      selectedRestaurant.lat,
      selectedRestaurant.lng
    );
    mapInstanceRef.current.setCenter(position);
    mapInstanceRef.current.setLevel(4);
  }, [isLoaded, selectedRestaurant]);

  return (
    <div ref={mapRef} className="w-full h-full rounded-lg" />
  );
}
