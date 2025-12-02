import React from "react";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { UserPostsTabs } from "@/components/community/profile/user-posts-tabs";
import { getUserProfile, getUserPosts, getCurrentUser } from "@/services/community";
import { formatRelativeTime } from "@/lib/utils";

interface UserProfilePageProps {
  params: Promise<{
    username: string;
  }>;
}

export default async function UserProfilePage({
  params,
}: UserProfilePageProps) {
  const { username } = await params;
  const decodedUsername = decodeURIComponent(username);

  try {
    const [userProfile, currentUser] = await Promise.all([
      getUserProfile(decodedUsername),
      getCurrentUser(),
    ]);

    if (!userProfile) {
      notFound();
    }

    const isOwnProfile = currentUser?.id === userProfile.id;

    // 게시글 데이터 로드 (본인 프로필인 경우 모든 상태, 아닌 경우 published만)
    const [publishedPostsData, draftPostsData] = await Promise.all([
      getUserPosts(decodedUsername, 1, 100, "published"), // 충분한 개수로 로드
      isOwnProfile ? getUserPosts(decodedUsername, 1, 100, "draft") : Promise.resolve({ posts: [], totalCount: 0 }),
    ]);

    return (
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* 프로필 헤더 */}
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-start gap-6">
                <Avatar className="w-24 h-24">
                  <AvatarImage
                    src={userProfile.avatar_url || "/placeholder.svg"}
                    alt={userProfile.username || "해커"}
                  />
                  <AvatarFallback className="text-2xl">
                    {userProfile.username?.[0] || userProfile.name?.[0] || "H"}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl font-bold">
                      {userProfile.username || userProfile.name || "익명 해커"}
                    </h1>
                    <Badge variant="secondary" className="text-sm">
                      해커
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">
                        {formatRelativeTime(userProfile.created_at)}부터 활동
                      </span>
                    </div>
                  </div>

                  {/* 통계 */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {userProfile.total_stars || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        총 획득 스타
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {userProfile.post_count || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        작성한 글
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {userProfile.comment_count || 0}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        작성한 댓글
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* 작성한 게시글 */}
          <Card>
            <CardContent className="pt-6">
              <UserPostsTabs
                isOwnProfile={isOwnProfile}
                publishedPosts={publishedPostsData.posts}
                draftPosts={draftPostsData.posts}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  } catch (error) {
    console.error("사용자 프로필 로드 실패:", error);
    notFound();
  }
}

export async function generateMetadata({ params }: UserProfilePageProps) {
  const { username } = await params;
  const decodedUsername = decodeURIComponent(username);

  try {
    const userProfile = await getUserProfile(decodedUsername);

    if (!userProfile) {
      return {
        title: "사용자를 찾을 수 없습니다",
      };
    }

    return {
      title: `${
        userProfile.username || userProfile.name || "익명 해커"
      }의 프로필`,
      description: `${
        userProfile.username || userProfile.name || "익명 해커"
      }의 커뮤니티 프로필을 확인해보세요.`,
    };
  } catch (error) {
    return {
      title: "사용자를 찾을 수 없습니다",
    };
  }
}
