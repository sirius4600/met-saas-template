export interface Post {
  id: string;
  title: string;
  content: any; // TipTap JSON content
  slug: string;
  excerpt?: string;
  author_id: string;
  status: "draft" | "published";
  featured_image?: string | null;
  category_id?: number;
  tags: string[];
  view_count?: number;
  like_count?: number;
  comment_count?: number;
  boost_count?: number;
  published_at?: string;
  created_at: string;
  updated_at: string;

  // 관계형 데이터
  author?: {
    id: string;
    username?: string;
    name?: string;
    avatar_url?: string;
  };
  category?: Category;
  comments?: Comment[];
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  parent_id?: string;
  like_count?: number;
  created_at: string;
  updated_at: string;

  // 관계형 데이터
  author?: {
    id: string;
    username?: string;
    name?: string;
    avatar_url?: string;
  };
  replies?: Comment[];
}

export interface PostLike {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface CommentLike {
  id: string;
  comment_id: string;
  user_id: string;
  created_at: string;
}

export interface CreatePostRequest {
  title: string;
  content: any;
  slug: string;
  excerpt?: string;
  status: "draft" | "published";
  featured_image?: string | null;
  category_id?: number;
  tags?: string[];
}

export interface UpdatePostRequest extends Partial<CreatePostRequest> {
  id: string;
}

export interface CreateCommentRequest {
  post_id: string;
  content: string;
  parent_id?: string;
}

export interface PostListParams {
  page?: number;
  limit?: number;
  category_id?: number;
  tag?: string;
  search?: string;
  status?: "draft" | "published";
  author_id?: string;
}

export interface PostListResponse {
  posts: Post[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
