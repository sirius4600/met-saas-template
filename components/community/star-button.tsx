"use client";

import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { togglePostLike, checkPostLikeStatus } from "@/services/community";
import { useCurrentUser } from "@/hooks/user-hook";
import { Button } from "@/components/ui/button";

interface StarButtonProps {
  postId: string;
  initialStarCount: number;
  className?: string;
}

export function StarButton({ postId, initialStarCount, className }: StarButtonProps) {
  const { data: user } = useCurrentUser();
  const [isStarred, setIsStarred] = useState(false);
  const [starCount, setStarCount] = useState(initialStarCount);
  const [isLoading, setIsLoading] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const checkStarStatus = async () => {
      if (user) {
        try {
          const starred = await checkPostLikeStatus(postId, user.id);
          setIsStarred(starred);
        } catch (error) {
          console.error("Failed to check star status:", error);
        }
      }
    };

    checkStarStatus();
  }, [postId, user]);

  const handleStarToggle = async () => {
    if (!user || isLoading) return;

    // Optimistic update - 즉시 UI 업데이트
    const previousStarred = isStarred;
    const previousStarCount = starCount;
    const newStarredState = !isStarred;

    setIsStarred(newStarredState);
    setStarCount(prev => newStarredState ? prev + 1 : prev - 1);
    setIsAnimating(true);

    try {
      setIsLoading(true);
      const actualStarredState = await togglePostLike(postId);

      // 서버 응답과 optimistic update가 다르면 수정
      if (actualStarredState !== newStarredState) {
        setIsStarred(actualStarredState);
        setStarCount(prev => actualStarredState ? prev + 1 : prev - 1);
      }
    } catch (error) {
      console.error("Failed to toggle star:", error);
      // 에러 발생시 이전 상태로 롤백
      setIsStarred(previousStarred);
      setStarCount(previousStarCount);
    } finally {
      setIsLoading(false);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleStarToggle}
      disabled={!user || isLoading}
      className={cn(
        "flex items-center gap-2 transition-all duration-200",
        "hover:bg-yellow-50 dark:hover:bg-yellow-950/20",
        "group",
        className
      )}
    >
      <Star
        className={cn(
          "w-4 h-4 transition-all duration-300",
          isStarred
            ? "fill-yellow-400 text-yellow-400"
            : "text-gray-400 group-hover:text-yellow-400",
          isAnimating && "scale-125"
        )}
      />
      <span
        className={cn(
          "text-sm font-medium transition-colors duration-200",
          isStarred
            ? "text-yellow-600 dark:text-yellow-400"
            : "text-gray-600 dark:text-gray-300 group-hover:text-yellow-600 dark:group-hover:text-yellow-400"
        )}
      >
        {starCount}
      </span>
    </Button>
  );
}