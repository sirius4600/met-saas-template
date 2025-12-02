"use client";

import React, { useState, useRef } from "react";
import { Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { debounce } from "lodash";
import { updatePostBoostCount } from "@/services/community";

interface BoostButtonProps {
  postId: string;
  initialBoostCount?: number;
}

export function BoostButton({
  postId,
  initialBoostCount = 0,
}: BoostButtonProps) {
  const [boostCount, setBoostCount] = useState(initialBoostCount);

  const debouncedSave = useRef(
    debounce(async (count: number) => {
      try {
        await updatePostBoostCount(postId, count);
      } catch (error) {
        console.error("Error saving boost:", error);
        setBoostCount(initialBoostCount);
      }
    }, 1000)
  ).current;

  const handleBoost = () => {
    const newCount = boostCount + 1;
    setBoostCount(newCount);
    debouncedSave(newCount);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleBoost}
      className="flex items-center gap-1 hover:bg-orange-50 hover:text-orange-600 transition-colors"
    >
      <Rocket className="w-4 h-4" />
      <span className="text-sm font-medium">{boostCount}</span>
    </Button>
  );
}
