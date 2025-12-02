"use client";

import React, { useState } from "react";
import { Search, Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommunitySearchModal } from "./community-search-modal";

export function CommunitySearchWrapper() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsSearchOpen(true)}
        className="gap-2"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">검색</span>
        <kbd className="hidden lg:inline-flex items-center gap-1 pointer-events-none select-none rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground ml-1">
          <span className="text-sm">⌘</span>K
        </kbd>
      </Button>

      <CommunitySearchModal
        open={isSearchOpen}
        onOpenChange={setIsSearchOpen}
      />
    </>
  );
}
