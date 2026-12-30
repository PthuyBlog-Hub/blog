# Personal Blog & CMS Platform

A full-stack monorepo technical blog and admin CMS built with **Go (Gin)**, **PostgreSQL**, and **Next.js 16**.

- **Live Blog:** [blog-web-esy.pages.dev](https://blog-web-esy.pages.dev)
- **Author Profile:** [blog-web-esy.pages.dev/about](https://blog-web-esy.pages.dev/about)
- **API Docs (Scalar):** `https://blog-api-eqcg.onrender.com/docs`

---

## Architecture

```mermaid
flowchart LR
  User["Reader / Admin Browser"] --> Web["blog-web (Next.js 16 • Cloudflare Pages Edge)"]
  Web -->|REST API + JWT| Api["blog-api (Go • Gin • Render Docker)"]
  Api --> DB[("PostgreSQL (GORM)")]
  Api --> CDN["Cloudinary (Media Upload)"]
```

### Repository Structure

```text
blog/
├── blog-api/                  # Go + Gin REST API
│   ├── cmd/main.go            # Application entrypoint
│   ├── internal/
│   │   ├── config/            # Environment & DSN configuration
│   │   ├── database/          # PostgreSQL + GORM bootstrap & admin seeding
│   │   ├── dto/               # Request / Response DTOs
│   │   ├── handlers/          # Auth, Post, Tag, Upload handlers
│   │   ├── middleware/        # JWT AuthRequired & OptionalAuth middleware
│   │   ├── models/            # User, Post, Tag GORM models
│   │   ├── router/            # Gin routing, CORS, Swagger & Scalar docs
│   │   ├── services/          # Cloudinary upload service
│   │   └── utils/             # JWT, bcrypt password, slug utilities
│   └── Dockerfile
├── blog-web/                  # Next.js 16 App Router Frontend + Admin CMS
│   ├── src/
│   │   ├── app/               # Public pages, About, Admin CMS, SEO (sitemap/robots/RSS)
│   │   ├── components/        # Header, PublicShell, MarkdownRenderer, PostEditor
│   │   ├── lib/               # Typed API client & cookie auth helpers
│   │   └── types/             # Shared TypeScript interfaces
│   └── Dockerfile
├── .github/workflows/         # CI/CD pipeline (Go test/vet/build, Next.js tsc/build, Render hook)
├── docker-compose.yml         # Local full-stack development stack
└── render.yaml                # Render deployment blueprint for blog-api
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend API** | Go, Gin, GORM, PostgreSQL, JWT (`golang-jwt/jwt/v5`), bcrypt, Swaggo / Scalar |
| **Media Storage** | Cloudinary Go SDK |
| **Frontend & CMS** | Next.js 16 (App Router, Edge Runtime), React 19, TypeScript, Tailwind CSS |
| **Infrastructure & CI/CD** | Docker, Docker Compose, Render (API), Cloudflare Pages (Web), GitHub Actions |

---

## Features

- **Public Blog:** Tag filtering, keyword search, custom zero-dependency Markdown renderer (code blocks with copy button, images with captions, headings, blockquotes), reading time estimation, and Author About page.
- **Admin CMS:** Cookie-based auth guard via Next.js middleware, split-view live Markdown editor, draft/published lifecycle management, tag management, and Cloudinary thumbnail upload.
- **SEO & Syndication:** Dynamic OpenGraph metadata, `sitemap.xml`, `robots.txt`, and RSS `feed.xml`.
- **API Hardening:** Lookup posts by numeric ID or slug, unique slug generation across soft-deleted records, full tag/thumbnail clearing on updates, and CORS configured for Cloudflare Pages previews.

---

## API Overview (`/api/v1`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Service health check |
| `POST` | `/api/v1/auth/login` | Public | Admin login, returns JWT token |
| `GET` | `/api/v1/posts` | Optional | List posts (`page`, `limit`, `search`, `status` for admin) |
| `GET` | `/api/v1/posts/:slug` | Optional | Fetch post by slug or numeric ID |
| `POST` | `/api/v1/posts` | Bearer JWT | Create post (draft or published) |
| `PUT` | `/api/v1/posts/:id` | Bearer JWT | Update post, tags, or thumbnail |
| `DELETE` | `/api/v1/posts/:id` | Bearer JWT | Soft-delete post |
| `GET` | `/api/v1/tags` | Public | List all tags |
| `POST` | `/api/v1/tags` | Bearer JWT | Create tag |
| `DELETE` | `/api/v1/tags/:id` | Bearer JWT | Delete tag |
| `POST` | `/api/v1/upload` | Bearer JWT | Upload image to Cloudinary (`multipart/form-data`) |
| `DELETE` | `/api/v1/upload` | Bearer JWT | Delete image from Cloudinary by `public_id` |
| `GET` | `/api/v1/resume/active` | Public | Fetch metadata for the single currently public CV |
| `GET` | `/api/v1/resume/active/file` | Public | Download the public CV PDF (`?inline=1` for browser preview) |
| `GET` | `/api/v1/resumes` | Bearer JWT | List all uploaded CV versions (Admin) |
| `POST` | `/api/v1/resumes` | Bearer JWT | Upload a PDF CV version (`multipart/form-data`, max 5MB) |
| `GET` | `/api/v1/resumes/:id/file` | Bearer JWT | Admin download/preview any CV version |
| `PATCH` | `/api/v1/resumes/:id` | Bearer JWT | Rename CV title (and optional filename) |
| `PATCH` | `/api/v1/resumes/:id/public` | Bearer JWT | Toggle public visibility (at most 1 CV public at a time) |
| `DELETE` | `/api/v1/resumes/:id` | Bearer JWT | Delete a CV version |

---

## Local Development

### Option 1: Docker Compose (Recommended)

1. Copy environment templates and fill in your credentials:
   ```bash
   cp .env.example .env
   cp blog-api/.env.example blog-api/.env
   cp blog-web/.env.example blog-web/.env.local
   ```
2. Start PostgreSQL, `blog-api`, and `blog-web`:
   ```bash
   docker compose up --build
   ```
3. Access locally:
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:8080/health`
   - API Docs: `http://localhost:8080/docs`

### Option 2: Run Services Individually

**Backend (`blog-api`):**
```bash
cd blog-api
go mod download
go run ./cmd/main.go
```

**Frontend (`blog-web`):**
```bash
cd blog-web
npm install
npm run dev
```

---

## Environment Variables

### `blog-api`
- `DATABASE_URL` *(or `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSLMODE`)*
- `PORT` / `APP_PORT` (default `8080`)
- `ALLOWED_ORIGINS` (comma-separated origins, supports wildcards like `https://*.pages.dev`)
- `JWT_SECRET`, `JWT_EXPIRED_HOURS`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (initial admin seed)

### `blog-web`
- `NEXT_PUBLIC_API_URL` (e.g., `http://localhost:8080/api/v1`)
- `NEXT_PUBLIC_SITE_URL` (e.g., `https://blog-web-esy.pages.dev`)

---

## Author

**Phan Trong Huy** — Backend Developer (.NET / Go)  
- GitHub: [github.com/PTHuy03](https://github.com/PTHuy03)
- LinkedIn: [linkedin.com/in/tronghuy0307](https://www.linkedin.com/in/tronghuy0307/)
- Blog & About: [blog-web-esy.pages.dev/about](https://blog-web-esy.pages.dev/about)
