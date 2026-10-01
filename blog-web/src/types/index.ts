export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  thumbnail?: string;
  status: "draft" | "published";
  author: User;
  tags: Tag[];
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PostListResponse {
  posts: Post[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}
