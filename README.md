# Blog Platform - Production-Ready Implementation

A full-stack blog platform demonstrating production-grade patterns:
- **Backend**: Go with Gin framework
- **Frontend**: React with TypeScript
- **Features**: Middleware chain, API versioning, idempotent operations, markdown support

## Architecture Highlights

### Backend (Go)
- ✅ Middleware chain: Logging → Rate Limiting → Recovery → Handler
- ✅ Structured logging with Zap
- ✅ API versioning (`/api/v1`)
- ✅ Idempotent POST with `Idempotency-Key` header
- ✅ Structured error responses
- ✅ In-memory data store (UUID-based)
- ✅ Rate limiting (60 requests/minute per IP)

### Frontend (React + TypeScript)
- ✅ React Router for navigation
- ✅ Axios API client
- ✅ React Context for global state
- ✅ Markdown rendering with `marked`
- ✅ Two-pane markdown editor with live preview
- ✅ Admin CRUD operations

## Quick Start

### 1. Start Backend
```bash
cd blog-backend
go run main.go
```
Backend runs on `http://localhost:8080`

### 2. Start Frontend
```bash
cd blog-frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

## API Endpoints

### Public
- `GET /api/v1/posts` - List all posts
- `GET /api/v1/posts/:id` - Get single post

### Admin
- `POST /api/v1/posts` - Create post (with `Idempotency-Key` header)
- `PUT /api/v1/posts/:id` - Update post
- `DELETE /api/v1/posts/:id` - Delete post

## Testing the API

### Create a post (idempotent)
```bash
curl -X POST http://localhost:8080/api/v1/posts \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-key-123" \
  -d '{
    "title": "My First Post",
    "content": "# Hello World\n\nThis is **markdown** content!"
  }'
```

### Retry with same key (returns same post)
```bash
curl -X POST http://localhost:8080/api/v1/posts \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-key-123" \
  -d '{
    "title": "Different Title",
    "content": "Different content"
  }'
```

### List posts
```bash
curl http://localhost:8080/api/v1/posts
```

### Get single post
```bash
curl http://localhost:8080/api/v1/posts/{post-id}
```

### Update post
```bash
curl -X PUT http://localhost:8080/api/v1/posts/{post-id} \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content"
  }'
```

### Delete post
```bash
curl -X DELETE http://localhost:8080/api/v1/posts/{post-id}
```

### Test rate limiting (send 61+ requests quickly)
```bash
for i in {1..65}; do
  curl http://localhost:8080/api/v1/posts
done
```

## Frontend Routes

- `/` - Post list page
- `/post/:id` - Post detail with rendered markdown
- `/admin` - Admin panel with CRUD operations

## Production Patterns Demonstrated

1. **Middleware Chain**: Composable request processing
2. **API Versioning**: Future-proof API design
3. **Idempotency**: Safe retry mechanism for POST requests
4. **Structured Logging**: Request ID, method, path, status, latency
5. **Rate Limiting**: Basic DOS protection
6. **Error Handling**: Consistent error response format
7. **Markdown Support**: Content flexibility
8. **Live Preview**: Real-time markdown rendering

## Next Steps (Optional Enhancements)

- [ ] Add JWT authentication
- [ ] Replace in-memory store with PostgreSQL
- [ ] Add pagination to post list
- [ ] Add search functionality
- [ ] Add post categories/tags
- [ ] Add image upload support
- [ ] Dockerize both services
- [ ] Add unit tests
- [ ] Add CI/CD pipeline

## Project Structure

```
blog-platform/
├── blog-backend/
│   ├── main.go              # Entry point, router setup
│   ├── handlers/
│   │   └── posts.go         # CRUD handlers
│   ├── middleware/
│   │   ├── logger.go        # Request logging
│   │   └── ratelimit.go     # Rate limiting
│   ├── models/
│   │   └── post.go          # Data models
│   └── utils/
│       └── errors.go        # Error helpers
└── blog-frontend/
    ├── src/
    │   ├── main.tsx         # Entry point with routing
    │   ├── api.ts           # Axios client
    │   ├── context.tsx      # React Context
    │   └── pages/
    │       ├── PostList.tsx # Home page
    │       ├── PostDetail.tsx # Post view
    │       └── Admin.tsx    # Admin panel
    └── vite.config.ts       # Proxy config
```

## Error Response Format

All errors follow this structure:
```json
{
  "error": {
    "code": "POST_NOT_FOUND",
    "message": "Post does not exist"
  }
}
```

## Checklist

- [x] Middleware chain working
- [x] API versioning implemented
- [x] Structured logging enabled
- [x] Idempotent POST working
- [x] Markdown rendering working
- [x] Admin CRUD working
- [x] Error handling consistent
- [x] Rate limiting functional
- [x] Two-pane markdown editor
- [x] React Context setup
