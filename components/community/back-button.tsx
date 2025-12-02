"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const router = useRouter();

  const handleBackClick = () => {
    // 이전 페이지가 커뮤니티 관련 페이지인지 확인
    if (typeof window !== 'undefined' && window.history.length > 1) {
      const referrer = document.referrer;
      
      // 이전 페이지가 커뮤니티 페이지면 브라우저 뒤로가기 사용
      if (referrer.includes('/community') && !referrer.includes('/community/new') && !referrer.includes('/edit')) {
        router.back();
      } else {
        // 외부에서 온 경우 커뮤니티 목록으로 이동
        router.push('/community');
      }
    } else {
      // 히스토리가 없으면 커뮤니티 목록으로 이동
      router.push('/community');
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleBackClick}
      className="gap-2 text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" />
      목록으로
    </Button>
  );
}