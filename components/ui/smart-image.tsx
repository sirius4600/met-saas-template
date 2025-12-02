"use client";

import React from "react";
import Image from "next/image";

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  fallbackClassName?: string;
}

export function SmartImage({ 
  src, 
  alt, 
  className = "", 
  fill = false,
  width = 1200,
  height = 630,
  sizes = "100vw",
  fallbackClassName = "w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm"
}: SmartImageProps) {
  const isInternalImage = src.includes(process.env.NEXT_PUBLIC_SUPABASE_URL || "");
  
  if (isInternalImage) {
    return (
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={sizes}
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={(e) => {
        const target = e.currentTarget;
        target.style.display = 'none';
        const parent = target.parentElement;
        if (parent) {
          // innerHTML 대신 안전한 DOM 조작 사용
          const fallbackDiv = document.createElement('div');
          fallbackDiv.className = fallbackClassName;
          fallbackDiv.textContent = '이미지를 불러올 수 없습니다';
          
          // 기존 자식 요소들 제거 후 새 요소 추가
          while (parent.firstChild) {
            parent.removeChild(parent.firstChild);
          }
          parent.appendChild(fallbackDiv);
        }
      }}
    />
  );
}
