"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TitleEditor } from "@/components/tiptap/tiptap-templates/title-editor/title-editor";
import {
  ArrowLeft,
  Save,
  Send,
  Image as ImageIcon,
  Tag,
  Check,
} from "lucide-react";
import { extractImagesFromContent } from "@/lib/tiptap-utils";
import { SmartImage } from "@/components/ui/smart-image";

interface PostEditorProps {
  mode: "create" | "edit";
  initialData?: {
    id?: string;
    title: string;
    content: any;
    featured_image?: string | null;
    category_id?: number;
    tags?: string[];
  };
  categories: Array<{ id: number; name: string; description: string }>;
  onSave: (data: {
    title: string;
    content: any;
    featured_image: string | null;
    category_id?: number;
    tags: string[];
    status: "draft" | "published";
  }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CommunityPostEditor({
  mode,
  initialData,
  categories,
  onSave,
  onCancel,
  isLoading = false,
}: PostEditorProps) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState<any>(initialData?.content || null);
  const [featuredImage, setFeaturedImage] = useState(
    initialData?.featured_image || ""
  );
  const [categoryId, setCategoryId] = useState<number>(
    initialData?.category_id || 3
  ); // 기본값: 자유게시판
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState("");

  // 초기 데이터가 변경될 때 상태 업데이트
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setContent(initialData.content);
      setFeaturedImage(initialData.featured_image || "");
      setCategoryId(initialData.category_id || 3);
      setTags(initialData.tags || []);
    }
  }, [initialData]);

  // 콘텐츠에서 이미지 추출
  const contentImages = React.useMemo(() => {
    if (!content) return [];
    return extractImagesFromContent(content);
  }, [content]);

  // 썸네일 이미지 선택 핸들러
  const handleImageSelect = (imageUrl: string) => {
    setFeaturedImage(imageUrl);
  };

  // 태그 추가
  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
      setTagInput("");
    }
  };

  // 태그 제거
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // 저장 (임시저장)
  const handleSaveDraft = () => {
    if (!title.trim()) {
      toast.error("제목을 입력해주세요.");
      return;
    }

    onSave({
      title: title.trim(),
      content,
      featured_image: featuredImage.trim() ? featuredImage.trim() : null,
      category_id: categoryId,
      tags: tags.length > 0 ? tags : [],
      status: "draft",
    });
  };

  // 발행
  const handlePublish = () => {
    if (!title.trim()) {
      toast.error("제목을 입력해주세요.");
      return;
    }

    if (!content) {
      toast.error("내용을 입력해주세요.");
      return;
    }

    onSave({
      title: title.trim(),
      content,
      featured_image: featuredImage.trim() ? featuredImage.trim() : null,
      category_id: categoryId,
      tags: tags.length > 0 ? tags : [],
      status: "published",
    });
  };

  // Enter 키로 태그 추가
  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onCancel}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            돌아가기
          </Button>
          <h1 className="text-xl md:text-2xl font-bold">
            {mode === "create" ? "새 게시글 작성" : "게시글 편집"}
          </h1>
        </div>
        <div className="flex items-center gap-2 md:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            disabled={isLoading}
            className="flex-1 md:flex-none"
          >
            <Save className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">임시저장</span>
            <span className="sm:hidden">저장</span>
          </Button>
          <Button
            onClick={handlePublish}
            disabled={isLoading}
            size="sm"
            className="flex-1 md:flex-none"
          >
            <Send className="h-4 w-4 mr-2" />
            {isLoading ? "발행 중..." : "발행"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
        {/* 메인 에디터 */}
        <div className="lg:col-span-3 space-y-4 lg:space-y-6">
          {/* 제목 */}
          <Card>
            <CardHeader>
              <CardTitle>제목</CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                placeholder="게시글 제목을 입력하세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-base md:text-lg"
              />
            </CardContent>
          </Card>

          {/* 내용 에디터 */}
          <Card>
            <CardHeader>
              <CardTitle>내용</CardTitle>
            </CardHeader>
            <CardContent>
              <TitleEditor content={content} onChange={setContent} />
            </CardContent>
          </Card>
        </div>

        {/* 사이드바 설정 */}
        <div className="space-y-4 lg:space-y-6">
          {/* 카테고리 */}
          <Card>
            <CardHeader>
              <CardTitle>카테고리</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={categoryId.toString()}
                onValueChange={(value) => setCategoryId(Number(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                    >
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* 대표 이미지 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                대표 이미지
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 직접 URL 입력 */}
              <div className="space-y-2">
                <Label className="text-sm">이미지 URL</Label>
                <Input
                  placeholder="이미지 URL을 입력하세요"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                />
              </div>

              {/* 콘텐츠에서 이미지 선택 */}
              {contentImages.length > 0 && (
                <div className="space-y-3">
                  <Label className="text-sm">콘텐츠에서 선택</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {contentImages.map((imageUrl, index) => (
                      <div
                        key={index}
                        className={`relative cursor-pointer rounded-lg border-2 overflow-hidden hover:border-primary transition-colors ${
                          featuredImage === imageUrl
                            ? "border-primary"
                            : "border-border"
                        }`}
                        onClick={() => handleImageSelect(imageUrl)}
                      >
                        <SmartImage
                          src={imageUrl}
                          alt={`콘텐츠 이미지 ${index + 1}`}
                          className="w-full h-16 sm:h-20 object-cover"
                        />
                        {featuredImage === imageUrl && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <div className="bg-primary rounded-full p-1">
                              <Check className="h-3 w-3 text-primary-foreground" />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 선택된 이미지 미리보기 */}
              {featuredImage && (
                <div className="space-y-2">
                  <Label className="text-sm">미리보기</Label>
                  <div className="relative">
                    <SmartImage
                      src={featuredImage}
                      alt="미리보기"
                      className="w-full h-24 sm:h-32 object-cover rounded border"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => setFeaturedImage("")}
                    >
                      제거
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 태그 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                태그
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="태그를 입력하세요"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyPress}
                  disabled={tags.length >= 5}
                  className="flex-1"
                />
                <Button
                  size="sm"
                  onClick={handleAddTag}
                  disabled={
                    !tagInput.trim() ||
                    tags.includes(tagInput.trim()) ||
                    tags.length >= 5
                  }
                  className="w-full sm:w-auto"
                >
                  추가
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-sm"
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-destructive"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                최대 5개까지 추가할 수 있습니다.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
