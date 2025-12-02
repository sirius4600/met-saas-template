import { Metadata } from "next";
import { CommunityNavbar } from "@/components/community/community-navbar";

export const metadata: Metadata = {
  title: "커뮤니티",
  description: "다양한 주제로 소통하고 정보를 공유하는 공간입니다.",
};

export default async function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* 고정 네비게이션 바 */}
      <CommunityNavbar />

      {/* 네비게이션 바 높이만큼 상단 패딩 추가 */}
      <div className="pt-14 md:pt-14">
        <div className="mx-auto py-8">
          {/* 메인 컨텐츠 영역 - 전체 너비 사용 */}
          <div className="w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}
