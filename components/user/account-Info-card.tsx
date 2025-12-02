"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCurrentUserProfile } from "@/hooks/user-hook";
import { useLocale } from "next-intl";
import type { AuthClaims } from "@/types/userType";

interface AccountInfoCardProps {
  user: AuthClaims | null;
}

export default function AccountInfoCard({ user }: AccountInfoCardProps) {
  const locale = useLocale();
  if (!user) return null;

  const { data: profile } = useCurrentUserProfile();
  const formatDate = (value?: string | null) => {
    if (!value) return "정보 없음";
    try {
      return new Date(value).toLocaleString(locale, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return value;
    }
  };

  const createdAt =
    profile?.created_at ?? user.created_at ?? user.last_sign_in_at;
  const updatedAt =
    profile?.updated_at ?? user.updated_at ?? user.last_sign_in_at;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>계정 정보</CardTitle>
        <CardDescription>계정 생성일 및 기타 정보</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center py-2">
            <span className="text-muted-foreground font-medium">
              로그인 방식:
            </span>
            <span className="font-medium">
              {user.app_metadata?.provider === "email"
                ? "이메일"
                : user.app_metadata?.provider === "kakao"
                ? "카카오"
                : user.app_metadata?.provider === "google"
                ? "구글"
                : user.app_metadata?.provider === "github"
                ? "깃허브"
                : user.app_metadata?.provider}
            </span>
          </div>
          <div className="flex justify-between items-center py-2 border-t border-border/50 pt-3">
            <span className="text-muted-foreground font-medium">
              계정 생성일:
            </span>
            <span className="font-medium">{formatDate(createdAt)}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted-foreground font-medium">
              최근 수정일:
            </span>
            <span className="font-medium">{formatDate(updatedAt)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
