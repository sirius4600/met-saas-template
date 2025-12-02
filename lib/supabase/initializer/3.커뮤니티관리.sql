-- ===== 커뮤니티 기능 확장 =====
-- 블로그 포스트 테이블에 커뮤니티 기능을 추가하는 SQL입니다.
-- 이 스크립트는 2.블로그관리.sql이 먼저 실행된 후에 실행해야 합니다.
-- 
-- 주요 변경사항:
-- - categories 테이블: 간단한 구조 (id: SERIAL, name, description)
-- - posts 테이블: category_id, view_count, like_count, comment_count 추가
-- - 모든 게시글(블로그/커뮤니티)에서 slug 사용

-- ===== 카테고리 테이블 =====
-- 카테고리 테이블 생성
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 기본 카테고리 데이터 삽입
INSERT INTO categories (name, description) VALUES
('블로그', '개발 관련 블로그 포스트'),
('공지사항', '중요한 공지사항'),
('자유게시판', '자유로운 토론과 소통'),
('질문답변', '기술 질문과 답변'),
('팁공유', '유용한 팁과 정보 공유')
ON CONFLICT (name) DO NOTHING;

-- 카테고리 테이블 RLS 활성화
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 카테고리를 조회할 수 있음
DROP POLICY IF EXISTS "카테고리 조회 가능" ON categories;
CREATE POLICY "카테고리 조회 가능" 
  ON categories FOR SELECT 
  USING (true);

-- ===== 포스트 테이블 확장 =====
-- 기존 posts 테이블에 커뮤니티 기능을 위한 컬럼 추가
ALTER TABLE posts ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS comment_count INTEGER DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS boost_count INTEGER;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS content_text TEXT;

-- author_id 외래키를 auth.users 및 profiles 양쪽과 일치시키도록 재구성
ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_author_id_fkey;
ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_author_id_fkey1;

DO $$
BEGIN
  ALTER TABLE posts
    ADD CONSTRAINT posts_author_id_fkey FOREIGN KEY (author_id)
    REFERENCES auth.users(id) ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE posts
    ADD CONSTRAINT posts_author_id_fkey1 FOREIGN KEY (author_id)
    REFERENCES profiles(id) ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ===== 댓글 테이블 =====
-- 댓글 테이블 생성
CREATE TABLE IF NOT EXISTS comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID,
  like_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  CONSTRAINT comments_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT comments_author_id_fkey1 FOREIGN KEY (author_id) REFERENCES profiles(id) ON UPDATE CASCADE,
  CONSTRAINT comments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- 기존 comments 테이블 구조 보정
ALTER TABLE comments ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0;
ALTER TABLE comments ALTER COLUMN like_count SET DEFAULT 0;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS parent_id UUID;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE comments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE comments ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE comments ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;

DO $$
BEGIN
  ALTER TABLE comments
    ADD CONSTRAINT comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE comments
    ADD CONSTRAINT comments_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE comments
    ADD CONSTRAINT comments_author_id_fkey1 FOREIGN KEY (author_id) REFERENCES profiles(id) ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE comments
    ADD CONSTRAINT comments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 댓글 테이블 RLS 활성화
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 공개된 포스트의 댓글을 조회할 수 있음
DROP POLICY IF EXISTS "공개 포스트 댓글 조회 가능" ON comments;
CREATE POLICY "공개 포스트 댓글 조회 가능" 
  ON comments FOR SELECT 
  USING (EXISTS(SELECT 1 FROM posts WHERE id = post_id AND status = 'published'));

-- 인증된 사용자만 댓글을 작성할 수 있음
DROP POLICY IF EXISTS "인증된 사용자 댓글 작성 가능" ON comments;
CREATE POLICY "인증된 사용자 댓글 작성 가능" 
  ON comments FOR INSERT 
  WITH CHECK (auth.uid() = author_id);

-- 댓글 작성자만 자신의 댓글을 수정할 수 있음
DROP POLICY IF EXISTS "댓글 작성자 수정 가능" ON comments;
CREATE POLICY "댓글 작성자 수정 가능" 
  ON comments FOR UPDATE 
  USING (auth.uid() = author_id);

-- 댓글 작성자만 자신의 댓글을 삭제할 수 있음
DROP POLICY IF EXISTS "댓글 작성자 삭제 가능" ON comments;
CREATE POLICY "댓글 작성자 삭제 가능" 
  ON comments FOR DELETE 
  USING (auth.uid() = author_id);

-- ===== 좋아요 테이블 =====
-- 포스트 좋아요 테이블 생성
CREATE TABLE IF NOT EXISTS post_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(post_id, user_id)
);

-- 댓글 좋아요 테이블 생성
CREATE TABLE IF NOT EXISTS comment_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  comment_id UUID REFERENCES comments ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(comment_id, user_id)
);

-- 좋아요 테이블들 RLS 활성화
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comment_likes ENABLE ROW LEVEL SECURITY;

-- 좋아요 조회 정책 (모든 사용자가 조회 가능)
DROP POLICY IF EXISTS "포스트 좋아요 조회 가능" ON post_likes;
CREATE POLICY "포스트 좋아요 조회 가능" 
  ON post_likes FOR SELECT 
  USING (true);

DROP POLICY IF EXISTS "댓글 좋아요 조회 가능" ON comment_likes;
CREATE POLICY "댓글 좋아요 조회 가능" 
  ON comment_likes FOR SELECT 
  USING (true);

-- 인증된 사용자만 좋아요 가능
DROP POLICY IF EXISTS "인증된 사용자 포스트 좋아요 가능" ON post_likes;
CREATE POLICY "인증된 사용자 포스트 좋아요 가능" 
  ON post_likes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "인증된 사용자 댓글 좋아요 가능" ON comment_likes;
CREATE POLICY "인증된 사용자 댓글 좋아요 가능" 
  ON comment_likes FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- 본인 좋아요만 삭제 가능
DROP POLICY IF EXISTS "본인 포스트 좋아요 삭제 가능" ON post_likes;
CREATE POLICY "본인 포스트 좋아요 삭제 가능" 
  ON post_likes FOR DELETE 
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "본인 댓글 좋아요 삭제 가능" ON comment_likes;
CREATE POLICY "본인 댓글 좋아요 삭제 가능" 
  ON comment_likes FOR DELETE 
  USING (auth.uid() = user_id);

-- ===== 트리거 함수들 =====
-- 포스트 좋아요 수 업데이트 함수
CREATE OR REPLACE FUNCTION update_post_like_count()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET like_count = like_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET like_count = like_count - 1 WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 댓글 좋아요 수 업데이트 함수
CREATE OR REPLACE FUNCTION update_comment_like_count()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE comments SET like_count = like_count + 1 WHERE id = NEW.comment_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE comments SET like_count = like_count - 1 WHERE id = OLD.comment_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 포스트 댓글 수 업데이트 함수
CREATE OR REPLACE FUNCTION update_post_comment_count()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET comment_count = comment_count - 1 WHERE id = OLD.post_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

-- 조회수 업데이트 함수
CREATE OR REPLACE FUNCTION increment_post_view_count(post_uuid UUID)
RETURNS void
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE posts SET view_count = view_count + 1 WHERE id = post_uuid;
END;
$$;

-- 트리거 생성
DROP TRIGGER IF EXISTS post_like_count_trigger ON post_likes;
CREATE TRIGGER post_like_count_trigger
  AFTER INSERT OR DELETE ON post_likes
  FOR EACH ROW EXECUTE FUNCTION update_post_like_count();

DROP TRIGGER IF EXISTS comment_like_count_trigger ON comment_likes;
CREATE TRIGGER comment_like_count_trigger
  AFTER INSERT OR DELETE ON comment_likes
  FOR EACH ROW EXECUTE FUNCTION update_comment_like_count();

DROP TRIGGER IF EXISTS post_comment_count_trigger ON comments;
CREATE TRIGGER post_comment_count_trigger
  AFTER INSERT OR DELETE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_post_comment_count();

-- ==============================================
-- 3. 커뮤니티관리.sql 롤백 SQL (모든 변경사항을 되돌리기 위한 코드)
-- 필요시 주석을 해제하고 실행하세요
-- ==============================================

/*
-- 트리거 삭제
DROP TRIGGER IF EXISTS post_comment_count_trigger ON comments;
DROP TRIGGER IF EXISTS comment_like_count_trigger ON comment_likes;
DROP TRIGGER IF EXISTS post_like_count_trigger ON post_likes;

-- 함수 삭제
DROP FUNCTION IF EXISTS increment_post_view_count(UUID);
DROP FUNCTION IF EXISTS update_post_comment_count();
DROP FUNCTION IF EXISTS update_comment_like_count();
DROP FUNCTION IF EXISTS update_post_like_count();

-- 좋아요 정책 삭제
DROP POLICY IF EXISTS "본인 댓글 좋아요 삭제 가능" ON comment_likes;
DROP POLICY IF EXISTS "본인 포스트 좋아요 삭제 가능" ON post_likes;
DROP POLICY IF EXISTS "인증된 사용자 댓글 좋아요 가능" ON comment_likes;
DROP POLICY IF EXISTS "인증된 사용자 포스트 좋아요 가능" ON post_likes;
DROP POLICY IF EXISTS "댓글 좋아요 조회 가능" ON comment_likes;
DROP POLICY IF EXISTS "포스트 좋아요 조회 가능" ON post_likes;

-- 댓글 정책 삭제
DROP POLICY IF EXISTS "댓글 작성자 삭제 가능" ON comments;
DROP POLICY IF EXISTS "댓글 작성자 수정 가능" ON comments;
DROP POLICY IF EXISTS "인증된 사용자 댓글 작성 가능" ON comments;
DROP POLICY IF EXISTS "공개 포스트 댓글 조회 가능" ON comments;

-- 카테고리 정책 삭제
DROP POLICY IF EXISTS "카테고리 조회 가능" ON categories;

-- 테이블 삭제 (외래키 순서에 맞춰)
DROP TABLE IF EXISTS comment_likes;
DROP TABLE IF EXISTS post_likes;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS categories;

-- posts 테이블에서 추가된 컬럼들 제거
ALTER TABLE posts DROP COLUMN IF EXISTS comment_count;
ALTER TABLE posts DROP COLUMN IF EXISTS like_count;
ALTER TABLE posts DROP COLUMN IF EXISTS view_count;
ALTER TABLE posts DROP COLUMN IF EXISTS category_id;
*/ 
