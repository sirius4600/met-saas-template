"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { NexitLogo } from "@/components/nexit-logo";
import DropdownAvatar from "@/components/user/dropdown-avatar";
import SigninDialog from "@/components/user/signin-dialog";
import { Button } from "@/components/ui/button";
import { Menu, Hash, Home, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCategories } from "@/services/community";
import { Category } from "@/types/postType";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CommunitySearchModal } from "@/components/community/community-search-modal";
import type { AuthClaims } from "@/types/userType";

const navigationItems = [
  { name: "Home", href: "/" },
  { name: "Docs", href: "/docs/nexit-saas-template" },
  { name: "UI", href: "/docs/nexit-ui" },
  { name: "Community", href: "/community" },
  { name: "문의하기", href: "/contact" },
];

export function CommunityNavbar() {
  const [user, setUser] = useState<AuthClaims | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    const loadCategories = async () => {
      try {
        const categoriesData = await getCategories();
        setCategories(categoriesData);
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    };

    getUser();
    loadCategories();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  // 키보드 단축키 지원 (Cmd/Ctrl + K) - 커뮤니티 페이지에서만 동작
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // 커뮤니티 페이지에서만 작동하도록 제한
      if (
        pathname.startsWith("/community") &&
        e.key === "k" &&
        (e.metaKey || e.ctrlKey)
      ) {
        e.preventDefault();
        setSearchModalOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [pathname]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* 왼쪽 - Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <NexitLogo width={80} height={24} />
            </Link>
          </div>

          {/* 중간 - Navigation Menu */}
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 rounded-md text-sm font-medium transition-colors hover:text-primary",
                    isActive
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.name}
                </Link>
              );
            })}

            {/* 커뮤니티 검색 버튼 - 커뮤니티 페이지에서만 표시 */}
            {pathname.startsWith("/community") && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchModalOpen(true)}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground ml-2"
              >
                <Search className="h-4 w-4" />
                <span className="hidden lg:inline">검색</span>
                <kbd className="hidden lg:inline-flex items-center gap-1 pointer-events-none select-none rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground ml-1">
                  <span className="text-sm">⌘</span>K
                </kbd>
              </Button>
            )}
          </div>

          {/* 오른쪽 - User Menu & Mobile Menu Button */}
          <div className="flex items-center gap-2">
            {loading ? (
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
            ) : user ? (
              <DropdownAvatar user={user} />
            ) : (
              <SigninDialog
                variant="ghost"
                classNames="hidden sm:flex"
                text="로그인"
              />
            )}

            {/* 모바일 햄버거 메뉴 버튼 */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-80 p-0 flex flex-col h-full"
              >
                <SheetHeader className="px-6 py-4 border-b flex-shrink-0">
                  <SheetTitle className="text-left">메뉴</SheetTitle>
                </SheetHeader>

                <ScrollArea className="flex-1 overflow-hidden">
                  <div className="px-6 py-4">
                    {/* 네비게이션 */}
                    <div className="space-y-2 mb-6">
                      {navigationItems.map((item) => {
                        const isActive =
                          pathname === item.href ||
                          (item.href !== "/" && pathname.startsWith(item.href));

                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                              "block px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                              isActive
                                ? "text-primary bg-primary/10"
                                : "text-muted-foreground hover:text-foreground hover:bg-accent"
                            )}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {item.name}
                          </Link>
                        );
                      })}
                    </div>

                    {/* 커뮤니티 카테고리 (커뮤니티 페이지에서만 표시) */}
                    {pathname.startsWith("/community") && (
                      <>
                        <div className="border-t pt-4 mb-4">
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSearchModalOpen(true);
                              setMobileMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2"
                          >
                            <Search className="h-4 w-4" />
                            검색
                            <kbd className="ml-auto inline-flex items-center gap-1 pointer-events-none select-none rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                              <span className="text-xs">⌘</span>K
                            </kbd>
                          </Button>
                        </div>
                        <div className="mb-6">
                          <h3 className="text-sm font-semibold mb-3">
                            카테고리
                          </h3>
                          <div className="space-y-1">
                            <Link
                              href="/community"
                              className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors hover:bg-accent"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              <Home className="h-4 w-4" />
                              전체 게시글
                            </Link>
                            {categories.map((category) => (
                              <Link
                                key={category.id}
                                href={`/community?category=${category.id}`}
                                className="flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors hover:bg-accent"
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                <Hash className="h-4 w-4" />
                                {category.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </ScrollArea>

                {/* 사용자 메뉴 */}
                <div className="border-t px-6 py-4 flex-shrink-0">
                  {loading ? (
                    <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
                  ) : user ? (
                    <div className="flex items-center gap-3">
                      <DropdownAvatar user={user} />
                      <span className="text-sm">
                        안녕하세요, {user.user_metadata.name || user.email}님!
                      </span>
                    </div>
                  ) : (
                    <SigninDialog
                      classNames="w-full"
                      text="로그인"
                      onOpen={() => setMobileMenuOpen(false)}
                    />
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* 검색 모달 */}
      <CommunitySearchModal
        open={searchModalOpen}
        onOpenChange={setSearchModalOpen}
      />
    </nav>
  );
}
