import { NextRequest, NextResponse } from "next/server";

const SPRING_API_URL = process.env.SPRING_API_URL || "http://localhost:8080";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") || "맛집";
  const maxResults = searchParams.get("maxResults") || "15";

  try {
    const res = await fetch(
      `${SPRING_API_URL}/api/restaurants/search?query=${encodeURIComponent(query)}`,
      { cache: "no-store" }
    );

    if (!res.ok) {
      const text = await res.text();
      console.error("Spring error:", res.status, text);
      return NextResponse.json(
        { error: "백엔드 서버 오류", detail: text },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Spring 연결 실패:", error);
    return NextResponse.json(
      { error: "백엔드 서버에 연결할 수 없습니다. Spring이 실행 중인지 확인하세요." },
      { status: 503 }
    );
  }
}
