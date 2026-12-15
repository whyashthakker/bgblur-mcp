# bgblur-mcp

Official Model Context Protocol (MCP) server for BGBlur.

This server lets Claude Desktop, Claude Code, Cursor, and other MCP-compatible
agents use BGBlur image and video processing tools through a small, stable API
surface.

The MCP server must only call the public BGBlur API:

```text
MCP client -> bgblur-mcp -> https://bgblur.com/api/v1/* -> BGBlur backend
```

It must not expose or depend on BGBlur internal routes, FastAPI URLs, RunPod
payloads, S3 bucket URLs, database models, webhook URLs, worker names, or any
other implementation detail.

## Status

This repository is the MCP server package. The intended implementation details
are documented in [codex.md](./codex.md) so Codex can scaffold and maintain the
server consistently.

## Features

- Blur image backgrounds
- Remove image backgrounds
- Blur faces in images and videos
- Blur license plates in images and videos
- Blur an arbitrary described object in images and videos (non-identity-targeted)
- Check async job status
- Upload local image and video files from the local stdio MCP server
- Check remaining credits
- List available BGBlur features and input schemas
- Authenticate with user-owned BGBlur API keys
- Return stable, user-facing JSON responses only

## Public API Boundary

The MCP server should call public API endpoints like:

```text
POST /api/v1/images/blur-background
POST /api/v1/images/remove-background
POST /api/v1/images/face-blur
POST /api/v1/images/license-plate-blur
POST /api/v1/images/blur-anything
POST /api/v1/videos/background-blur
POST /api/v1/videos/face-blur
POST /api/v1/videos/license-plate-blur
POST /api/v1/videos/blur-anything
GET  /api/v1/jobs/{job_id}
POST /api/v1/uploads/image
POST /api/v1/uploads/video
GET  /api/v1/me/credits
GET  /api/v1/features
```

All requests use bearer authentication:

```http
Authorization: Bearer vba_your_api_key
```

## MCP Tools

### `check_credits`

Check the remaining credits for the API key user.

Input:

```json
{}
```

### `list_features`

List all available BGBlur tools, endpoints, input schemas, and credit costs.

Input:

```json
{}
```

### `upload_image`

Upload a local image file to BGBlur and return a CDN URL. This tool is only
available in the local stdio MCP server, not the hosted remote MCP server.

Input:

```json
{
  "file_path": "/Users/rahulsantra/Downloads/image.png"
}
```

Output:

```json
{
  "success": true,
  "image_url": "https://cdn.bgblur.com/uploads/image.png",
  "media_url": "https://cdn.bgblur.com/uploads/image.png"
}
```

### `upload_video`

Upload a local video file to BGBlur and return a CDN URL. This tool is only
available in the local stdio MCP server.

Input:

```json
{
  "file_path": "/Users/rahulsantra/Downloads/video.mp4"
}
```

### `blur_background`

Blur an image background with configurable intensity.

Input:

```json
{
  "image_url": "https://example.com/image.jpg",
  "blur_strength": 0.7,
  "output_format": "png"
}
```

Output:

```json
{
  "success": true,
  "output_url": "https://cdn.bgblur.com/results/image.png",
  "credits_used": 1,
  "remaining_credits": 99
}
```

### `remove_background`

Remove an image background.

Input:

```json
{
  "image_url": "https://example.com/image.jpg",
  "output_transparent": true,
  "output_format": "png"
}
```

### `blur_faces`

Blur faces in an image or video.

Input:

```json
{
  "media_url": "https://example.com/photo.jpg",
  "media_type": "image",
  "blur_strength": 0.8,
  "pixelated": false
}
```

### `blur_license_plates`

Blur license plates in an image or video.

Input:

```json
{
  "media_url": "https://example.com/dashcam.mp4",
  "media_type": "video",
  "blur_strength": 0.8,
  "pixelated": false
}
```

### `blur_video_background`

Blur a video background.

Input:

```json
{
  "video_url": "https://example.com/video.mp4",
  "blur_strength": 0.7
}
```

Async output:

```json
{
  "success": true,
  "job_id": "job_abc123",
  "status": "queued"
}
```

### `blur_anything`

Blur whatever is described in a free-text prompt, anywhere it appears in an
image or video (e.g. `"the red car"` or `"all phone screens"`). The prompt
must describe an object, not a person's face or identity — use `blur_faces`
for that; this tool rejects identity-targeted prompts.

Input:

```json
{
  "media_url": "https://example.com/image.jpg",
  "media_type": "image",
  "prompt": "the red car",
  "blur_strength": 0.7,
  "pixelated": false
}
```

### `get_job_status`

Check the result of an async BGBlur job.

Input:

```json
{
  "job_id": "job_abc123"
}
```

Output:

```json
{
  "success": true,
  "job_id": "job_abc123",
  "status": "completed",
  "output_url": "https://cdn.bgblur.com/results/video.mp4",
  "credits_used": 12,
  "remaining_credits": 87
}
```

## Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/bgblur-mcp.git
cd bgblur-mcp
```

Install dependencies:

```bash
npm install
```

Create `.env`:

```env
BGBLUR_API_KEY=your_bgblur_api_key
BGBLUR_API_BASE_URL=https://bgblur.com/api/v1
```

Build the server:

```bash
npm run build
```

Run locally:

```bash
npm run dev
```

Run as a remote Streamable HTTP MCP server:

```bash
npm run dev:http
```

Production HTTP entrypoint:

```bash
npm run start:http
```

By default, the MCP server calls:

```text
https://bgblur.com/api/v1
```

Use `BGBLUR_API_BASE_URL` only for staging or local testing. Do not hard-code
environment-specific URLs inside tool implementations.

## Claude Desktop Configuration

After building the server, add it to your Claude Desktop MCP config:

```json
{
  "mcpServers": {
    "bgblur": {
      "command": "node",
      "args": ["/absolute/path/to/bgblur-mcp/dist/server.js"],
      "env": {
        "BGBLUR_API_KEY": "vba_your_api_key",
        "BGBLUR_API_BASE_URL": "https://bgblur.com/api/v1"
      }
    }
  }
}
```

## Remote MCP Configuration

When hosted at `https://mcp.bgblur.com`, remote MCP clients should connect to:

```text
https://mcp.bgblur.com/mcp
```

Remote requests must include the user's BGBlur API key as a bearer token:

```http
Authorization: Bearer vba_user_api_key
```

The remote MCP server forwards that same user key to `https://bgblur.com/api/v1`.
This keeps billing, usage limits, credits, and jobs per user.

## Security

- Never hard-code API keys.
- Never print API keys in logs.
- Never return BGBlur internal URLs, S3 URLs, FastAPI URLs, RunPod IDs, or raw
  upstream worker payloads.
- Validate every tool input with a schema.
- Return clear user-facing errors without leaking stack traces or internal
  service names.

## Deployment

### Docker

```bash
# Build
docker build -t bgblur-mcp .

# Run
docker run -d \
  --name bgblur-mcp \
  -p 3000:3000 \
  -e NODE_ENV=production \
  bgblur-mcp
```

The server listens on `0.0.0.0:3000` by default. Set `PORT` and `HOST` to override.

### Railway

1. Connect your GitHub repository to Railway.
2. Set the start command: `node dist/http-server.js`
3. Add environment variables in the Railway dashboard:

```
NODE_ENV=production
```

Railway automatically sets `PORT` and provides HTTPS.

### Render

1. Create a new **Web Service** from your repository.
2. **Runtime**: Node
3. **Build Command**: `npm ci && npm run build`
4. **Start Command**: `node dist/http-server.js`
5. No additional env vars required — set `NODE_ENV=production` for production mode.

### Fly.io

```toml
# fly.toml
[build]
  dockerfile = "Dockerfile"

[env]
  NODE_ENV = "production"

[[services]]
  port = 3000
  protocol = "tcp"
  [[services.ports]]
    port = 80
    handlers = ["http"]
  [[services.ports]]
    port = 443
    handlers = ["tls"]
```

```bash
fly launch --no-deploy
fly deploy
```

### Cloud Run

```bash
gcloud builds submit --tag gcr.io/PROJECT/bgblur-mcp
gcloud run deploy bgblur-mcp \
  --image gcr.io/PROJECT/bgblur-mcp \
  --set-env-vars "NODE_ENV=production" \
  --allow-unauthenticated
```

### Production Best Practices

- **No server-side API key needed**: The HTTP server does not require `BGBLUR_API_KEY` in its environment. Each MCP client sends its own BGBlur API key as a Bearer token (`Authorization: Bearer vba_...`) with every request. This keeps billing, usage, and credits isolated per user.
- **Health Check**: Point your platform's health check to `GET /health`. Returns `200 OK` with service metadata.
- **Graceful Shutdown**: The HTTP server handles `SIGTERM` and `SIGINT` by closing connections cleanly within 10 seconds.
- **Logging**: Request logs are output to stdout with `[INFO]` prefix. Set `LOG_LEVEL=warn` to reduce verbosity.
- **CORS**: Cross-origin requests are supported with permissive defaults. Restrict `Access-Control-Allow-Origin` as needed.
- **Host Validation**: Set `ALLOWED_HOSTS` (comma-separated) for DNS rebinding protection when binding to `0.0.0.0`.

## Development Notes

The MCP server should be a thin client over the BGBlur public API. Any business
logic such as credits, billing, usage logging, policy checks, worker selection,
webhooks, and storage should remain inside BGBlur's backend.

See [codex.md](./codex.md) for the complete implementation brief.

## License

MIT License

## Links

- Website: https://bgblur.com
- MCP Protocol: https://modelcontextprotocol.io
- Claude: https://claude.ai

## Interactive ChatGPT workspace

The HTTP MCP server now also exposes `open_bgblur_workspace` and the resource
`ui://bgblur/workspace-v1.html` (`text/html;profile=mcp-app`). ChatGPT and other
MCP Apps hosts can render this workspace in a conversation. The existing
processing tools remain available without a UI.

The workspace accepts a public HTTPS media URL or a local image/video file. It
calls the existing BGBlur tools over the MCP Apps bridge; BGBlur credentials
stay on the MCP server. Image files are limited to 10 MiB and video files to
25 MiB for inline upload. Use public URLs for larger files. The UI can select
face blur, plate blur, image background blur/removal, described-object blur, or
video background blur, and can check asynchronous job status. A processed media
link opens through the host bridge.

### Build and deployment

`npm ci && npm run build` produces `dist/http-server.js` and `dist/widget.js`.
The existing Dockerfile copies both into its final image. Continue using
`npm run start:http` and the existing `https://mcp.bgblur.com/mcp` endpoint.
The OAuth and BGBlur API environment variables are unchanged; see
`.env.example`. The `/health` endpoint remains available.

The server UI is hosted by the MCP endpoint and requires no new plugin ZIP.
After deployment, request an MCP rescan in the OpenAI plugin dashboard and
confirm `open_bgblur_workspace` appears with a UI resource. Test it in a new
ChatGPT conversation with a connected BGBlur account. A rollback uses the
previous Railway deployment image; the existing MCP URL remains the same.

The local MCP integration test confirms resource discovery and tool metadata.
Rendering inside ChatGPT and real media processing require a connected account
and must be checked in the target host before claiming production compatibility.
