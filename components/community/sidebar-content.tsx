import React from "react";
import { Post } from "@/types/postType";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, Star, MessageCircle } from "lucide-react";
import Link from "next/link";

interface SidebarContentProps {
  popularPosts: Post[];
}

export function SidebarContent({ popularPosts }: SidebarContentProps) {
  return (
    <div className="space-y-4 lg:space-y-6">
      {/* 인기 게시글 */}
      <Card>
        <CardHeader className="pb-3 lg:pb-6">
          <CardTitle className="text-base lg:text-lg flex items-center gap-2">
            <TrendingUp className="h-4 w-4 lg:h-5 lg:w-5 text-orange-500" />
            인기 게시글
          </CardTitle>
        </CardHeader>
        <CardContent>
          {popularPosts.length > 0 ? (
            <div className="space-y-4">
              {popularPosts.map((post, index) => (
                <div key={post.id}>
                  <Link
                    href={`/community/${encodeURIComponent(post.slug)}`}
                    className="block"
                  >
                    <div className="group">
                      <div className="flex items-start gap-3">
                        <Badge variant="secondary" className="text-xs">
                          {index + 1}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm leading-5 group-hover:text-primary transition-colors line-clamp-2">
                            {post.title}
                          </h4>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {post.like_count || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageCircle className="h-3 w-3" />
                              {post.comment_count || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                  {index < popularPosts.length - 1 && (
                    <Separator className="mt-4" />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              아직 인기 게시글이 없습니다.
            </p>
          )}
        </CardContent>
      </Card>

      {/* CTA 섹션 - 모바일에서 숨김 */}
      {/* <Card className="hidden lg:block">
        <CardHeader>
          <CardTitle className="text-lg">커뮤니티 참여하기</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            우리 커뮤니티에 참여해서 다양한 사람들과 소통해보세요!
          </div>
          <div className="space-y-2">
            <Button className="w-full" asChild>
              <Link href="/community/new">글쓰기</Link>
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/sign-up">회원가입</Link>
            </Button>
          </div>
        </CardContent>
      </Card> */}

      {/* 이벤트 섹션 - 모바일에서 간소화 */}
      <Card className="lg:block">
        <CardHeader className="pb-3 lg:pb-6">
          <CardTitle className="text-base lg:text-lg">이벤트</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 lg:space-y-4">
            {/* Vive Coding Study 얼리액세스 이벤트 */}
            <div className="bg-gradient-to-r from-violet-400 via-purple-500 to-fuchsia-500 text-white p-3 lg:p-4 rounded-lg shadow-lg shadow-purple-500/30 border border-purple-400/20 backdrop-blur-sm">
              <h4 className="font-semibold mb-1 lg:mb-2 text-sm lg:text-base">
                🚀 Vive Coding Study 얼리액세스
              </h4>
              <p className="text-xs lg:text-sm opacity-90 mb-2 lg:mb-3">
                AI 코딩을 넘어 진짜 서비스 운영까지! SaaS Template과 함께하는
                실전 스터디
              </p>
              <Button size="sm" className="w-full text-xs lg:text-sm" asChild>
                <Link href="/vive-coding-study">지금 신청하기</Link>
              </Button>
            </div>

            {/* 두 번째 이벤트는 데스크톱에서만 표시 */}
            <div className="hidden lg:block bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 text-white p-4 rounded-lg shadow-lg shadow-green-500/30 border border-emerald-400/20 backdrop-blur-sm">
              <h4 className="font-semibold mb-2">
                💰 수익형 서비스 구축 챌린지
              </h4>
              <p className="text-sm opacity-90 mb-3">
                월 100만원+ 수익 목표로 실제 서비스를 만들어보세요!
              </p>
              <Button size="sm" className="w-full" asChild>
                <Link href="/vive-coding-study">도전하기</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
