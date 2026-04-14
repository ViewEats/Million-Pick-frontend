export interface VideoInfo {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  viewCount: number;
  publishedAt: string;
  url: string;
}

export interface RestaurantInfo {
  name: string;
  address: string;
  lat?: number;
  lng?: number;
  videoId: string;
  videoTitle: string;
  videoUrl: string;
  thumbnail: string;
  channelTitle: string;
  viewCount: number;
}

export interface KakaoPlace {
  place_name: string;
  road_address_name: string;
  address_name: string;
  x: string; // longitude
  y: string; // latitude
  place_url: string;
}
