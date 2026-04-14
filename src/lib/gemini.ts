import { GoogleGenerativeAI } from "@google/generative-ai";
import { VideoInfo, RestaurantInfo } from "@/types";

export async function extractRestaurantInfo(
  video: VideoInfo
): Promise<RestaurantInfo | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API key is not configured");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
다음 유튜브 영상 정보에서 맛집/음식점 정보를 추출해주세요.

영상 제목: ${video.title}
영상 설명: ${video.description}
채널명: ${video.channelTitle}

위 정보에서 음식점 이름과 주소(또는 위치)를 추출해주세요.
반드시 아래 JSON 형식으로만 응답해주세요. 음식점 정보가 없으면 null을 반환하세요.

{
  "name": "음식점 이름",
  "address": "주소 또는 지역명 (가능한 한 상세하게, 한국 주소 형식)"
}

주의사항:
- 음식점 이름이 명확하지 않으면 null 반환
- 주소는 한국 주소 형식으로 (예: 서울특별시 마포구 홍대입구역)
- JSON만 반환, 다른 텍스트 없이
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.name || !parsed.address) return null;

    return {
      name: parsed.name,
      address: parsed.address,
      videoId: video.videoId,
      videoTitle: video.title,
      videoUrl: video.url,
      thumbnail: video.thumbnail,
      channelTitle: video.channelTitle,
      viewCount: video.viewCount,
    };
  } catch {
    return null;
  }
}
