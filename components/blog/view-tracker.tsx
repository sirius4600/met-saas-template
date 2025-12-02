"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface ViewTrackerProps {
  postId: string;
}

export function ViewTracker({ postId }: ViewTrackerProps) {
  useEffect(() => {
    if (!postId) return;

    const trackView = async () => {
      const supabase = createClient();

      // 쿠키에서 이미 조회한 포스트 목록 가져오기
      const viewedPosts = getViewedPosts();
      const postKey = `post_${postId}`;

      // 현재 시간
      const now = new Date().getTime();

      // 30분 내에 이미 조회했는지 확인
      if (viewedPosts[postKey] && now - viewedPosts[postKey] < 30 * 60 * 1000) {
        return;
      }

      // 조회수 증가 API 호출
      try {
        const { error } = await supabase.rpc("increment_post_view_count", {
          post_uuid: postId,
        });

        if (error) {
          console.error("조회수 증가 실패:", error);
          return;
        }

        // 쿠키에 조회 기록 저장
        viewedPosts[postKey] = now;
        setViewedPosts(viewedPosts);
      } catch (error) {
        console.error("조회수 증가 실패:", error);
      }
    };

    // 페이지 로드 후 잠시 대기 후 실행 (사용자가 실제로 페이지를 읽는지 확인)
    const timer = setTimeout(trackView, 1000);

    return () => clearTimeout(timer);
  }, [postId]);

  // 이 컴포넌트는 UI를 렌더링하지 않음
  return null;
}

// 쿠키에서 조회한 포스트 목록 가져오기
function getViewedPosts(): Record<string, number> {
  if (typeof window === "undefined") return {};

  try {
    const cookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("viewed_posts="));

    if (!cookie) return {};

    const data = cookie.split("=")[1];
    return JSON.parse(decodeURIComponent(data));
  } catch (error) {
    console.error("쿠키 파싱 오류:", error);
    return {};
  }
}

// 쿠키에 조회한 포스트 목록 저장하기
function setViewedPosts(viewedPosts: Record<string, number>): void {
  if (typeof window === "undefined") return;

  try {
    // 7일 이상 된 기록 정리
    const now = new Date().getTime();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

    const cleanedPosts = Object.entries(viewedPosts)
      .filter(([_, timestamp]) => timestamp > sevenDaysAgo)
      .reduce((acc, [key, timestamp]) => {
        acc[key] = timestamp;
        return acc;
      }, {} as Record<string, number>);

    // 쿠키에 저장 (30일 만료)
    const expires = new Date();
    expires.setDate(expires.getDate() + 30);

    document.cookie = `viewed_posts=${encodeURIComponent(
      JSON.stringify(cleanedPosts)
    )}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  } catch (error) {
    console.error("쿠키 저장 오류:", error);
  }
}
