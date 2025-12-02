"use client";

import React from "react";
import Link from "next/link";
import { Post } from "@/types/postType";
import { SmartImage } from "@/components/ui/smart-image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Eye, Star, MessageCircle } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const getExcerpt = (content: any) => {
    if (typeof content === "string") return content.substring(0, 150);
    if (content?.content) {
      const textContent = content.content
        .filter((block: any) => block.type === "paragraph")
        .map((block: any) =>
          block.content?.map((text: any) => text.text).join("")
        )
        .join(" ");
      return textContent.substring(0, 150);
    }
    return "";
  };

  const getFirstImageFromContent = (content: any): string | null => {
    if (!content?.content) return null;

    for (const block of content.content) {
      if (block.type === "image" && block.attrs?.src) {
        return block.attrs.src;
      }
    }
    return null;
  };

  return (
    <Link
      href={
        post.status === "draft"
          ? `/community/${encodeURIComponent(post.slug)}/edit`
          : `/community/${encodeURIComponent(post.slug)}`
      }
      prefetch={true}
      className="block transform transition-transform duration-200 hover:scale-[1.01]"
    >
      <Card className="hover:shadow-lg hover:-translate-y-2 hover:scale-[1.01] transition-all duration-300 ease-out cursor-pointer group gap-0">
        <CardHeader className="pb-2 lg:pb-3 px-4 lg:px-6 pt-0">
          <div className="flex items-start justify-between gap-3 lg:gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                {post.category && (
                  <Badge variant="outline" className="text-xs">
                    {post.category.name}
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(post.created_at)}
                </span>
              </div>
              <CardTitle className="hover:text-primary cursor-pointer line-clamp-2 mb-2">
                {post.title}
              </CardTitle>
              {getExcerpt(post.content) && (
                <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
                  {getExcerpt(post.content)}
                  {getExcerpt(post.content).length >= 150 ? "..." : ""}
                </p>
              )}

              {/* 태그 - 데스크톱에서만 표시 */}
              {post.tags && post.tags.length > 0 && (
                <div className="hidden lg:flex flex-wrap gap-1 mb-2">
                  {post.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* 썸네일 - 모바일에서 크기 축소 */}
            {(post.featured_image || getFirstImageFromContent(post.content)) && (
              <div className="flex-shrink-0">
                <div className="relative w-20 h-16 lg:w-40 lg:h-24 rounded-lg overflow-hidden hover:opacity-80 transition-opacity">
                  <SmartImage
                    src={post.featured_image || getFirstImageFromContent(post.content) || ""}
                    alt={post.title}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0 px-4 lg:px-6 pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {post.author?.username ? (
                <div
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = `/community/profile/${encodeURIComponent(
                      post.author!.username!
                    )}`;
                  }}
                >
                  <Avatar className="w-6 h-6">
                    <AvatarImage
                      src={post.author?.avatar_url || "/placeholder.svg"}
                      alt={post.author?.username || post.author?.name || "익명"}
                    />
                    <AvatarFallback className="text-xs">
                      {post.author?.username?.[0] ||
                        post.author?.name?.[0] ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-muted-foreground hover:text-foreground">
                    {post.author?.username || post.author?.name || "익명"}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Avatar className="w-6 h-6">
                    <AvatarImage
                      src={post.author?.avatar_url || "/placeholder.svg"}
                      alt={post.author?.username || post.author?.name || "익명"}
                    />
                    <AvatarFallback className="text-xs">
                      {post.author?.username?.[0] ||
                        post.author?.name?.[0] ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-muted-foreground">
                    {post.author?.username || post.author?.name || "익명"}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {/* <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{post.view_count || 0}</span>
              </div> */}
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4" />
                <span>{post.like_count || 0}</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageCircle className="w-4 h-4" />
                <span>{post.comment_count || 0}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
