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

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreatePostInput {
  title: string;
  content: string;
  thumbnail?: string;
  status: "draft" | "published";
  tag_ids: number[];
}

export interface UpdatePostInput {
  title?: string;
  content?: string;
  thumbnail?: string;
  status?: "draft" | "published";
  tag_ids?: number[];
}

export interface UploadResponse {
  url: string;
  public_id: string;
  message: string;
}

export interface Resume {
  id: number;
  title: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  is_public: boolean;
  download_count: number;
  created_at: string;
  updated_at: string;
}
