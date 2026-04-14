import axios from "axios";
import { KakaoPlace } from "@/types";

export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  const apiKey = process.env.KAKAO_REST_API_KEY;
  if (!apiKey) throw new Error("Kakao REST API key is not configured");

  try {
    const res = await axios.get(
      "https://dapi.kakao.com/v2/local/search/address.json",
      {
        params: { query: address },
        headers: { Authorization: `KakaoAK ${apiKey}` },
      }
    );

    if (res.data.documents.length > 0) {
      const doc = res.data.documents[0];
      return {
        lat: parseFloat(doc.y),
        lng: parseFloat(doc.x),
      };
    }

    // Fallback: keyword search
    const keywordRes = await axios.get(
      "https://dapi.kakao.com/v2/local/search/keyword.json",
      {
        params: { query: address },
        headers: { Authorization: `KakaoAK ${apiKey}` },
      }
    );

    if (keywordRes.data.documents.length > 0) {
      const place: KakaoPlace = keywordRes.data.documents[0];
      return {
        lat: parseFloat(place.y),
        lng: parseFloat(place.x),
      };
    }

    return null;
  } catch {
    return null;
  }
}
