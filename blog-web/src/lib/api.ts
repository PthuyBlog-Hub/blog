import type {
  Post,
  PostListResponse,
  Tag,
  AuthResponse,
  CreatePostInput,
  UpdatePostInput,
  UploadResponse,
  Resume,
} from "../types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

// Auth
export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Đăng nhập thất bại");
  }

  return res.json();
}

// Posts (Public & Admin)
export async function getPosts(
  page = 1,
  limit = 10,
  search = "",
  status = "",
  token?: string
): Promise<PostListResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    ...(search && { search }),
    ...(status && { status }),
  });

  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/posts?${params.toString()}`, {
    cache: "no-store",
    headers,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch posts: ${res.statusText}`);
  }

  return res.json();
}

export async function getPostBySlug(slug: string, token?: string): Promise<Post> {
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/posts/${slug}`, {
    cache: "no-store",
    headers,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch post: ${res.statusText}`);
  }

  return res.json();
}

export async function getPostById(id: string | number, token?: string): Promise<Post> {
  return getPostBySlug(String(id), token);
}

export async function createPost(input: CreatePostInput, token: string): Promise<Post> {
  const res = await fetch(`${API_URL}/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể tạo bài viết");
  }

  return res.json();
}

export async function updatePost(
  id: number,
  input: UpdatePostInput,
  token: string
): Promise<Post> {
  const res = await fetch(`${API_URL}/posts/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể cập nhật bài viết");
  }

  return res.json();
}

export async function deletePost(id: number, token: string): Promise<void> {
  const res = await fetch(`${API_URL}/posts/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể xóa bài viết");
  }
}

// Tags
export async function getTags(): Promise<Tag[]> {
  try {
    const res = await fetch(`${API_URL}/tags`, {
      cache: "no-store",
    });

    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function createTag(name: string, token: string): Promise<Tag> {
  const res = await fetch(`${API_URL}/tags`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể tạo tag");
  }

  return res.json();
}

export async function deleteTag(id: number, token: string): Promise<void> {
  const res = await fetch(`${API_URL}/tags/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể xóa tag");
  }
}

// Upload
export async function uploadImage(file: File, token: string, folder = "blog"): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Upload ảnh thất bại");
  }

  return res.json();
}

// Resumes (Public & Admin)
export async function getActiveResume(): Promise<Resume | null> {
  try {
    const res = await fetch(`${API_URL}/resume/active`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function getResumes(token: string): Promise<Resume[]> {
  const res = await fetch(`${API_URL}/resumes`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể tải danh sách CV");
  }

  return res.json();
}

export async function uploadResume(
  file: File,
  title: string,
  isPublic: boolean,
  token: string
): Promise<Resume> {
  const formData = new FormData();
  formData.append("file", file);
  if (title.trim()) {
    formData.append("title", title.trim());
  }
  formData.append("is_public", String(isPublic));

  const res = await fetch(`${API_URL}/resumes`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Upload CV thất bại");
  }

  return res.json();
}

export async function toggleResumePublic(
  id: number,
  isPublic: boolean,
  token: string
): Promise<Resume> {
  const res = await fetch(`${API_URL}/resumes/${id}/public`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ is_public: isPublic }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể cập nhật trạng thái công khai của CV");
  }

  return res.json();
}

export async function updateResume(
  id: number,
  payload: { title: string; file_name?: string },
  token: string
): Promise<Resume> {
  const res = await fetch(`${API_URL}/resumes/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: payload.title.trim(),
      ...(payload.file_name?.trim() && { file_name: payload.file_name.trim() }),
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể cập nhật thông tin CV");
  }

  return res.json();
}

export async function deleteResume(id: number, token: string): Promise<void> {
  const res = await fetch(`${API_URL}/resumes/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || "Không thể xóa CV");
  }
}
