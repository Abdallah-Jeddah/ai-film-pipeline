# AI Film Factory

Approval-gated backend for 60-second 3D children's videos.

## Approved production profile

- 60 seconds per episode
- 9:16 vertical
- New characters for every story
- Separate Arabic and English exports
- Audience bands: 3–5, 6–8, 9–12, or mixed
- Target: up to 3 projects per day
- Human approval required after story + storyboard and before paid generation

## Current implementation

The API currently supports:
- PostgreSQL initialization
- API-key authentication for project endpoints
- Project creation in `pending_approval`
- Project retrieval
- Explicit approval recording
- Health check

**Important:** approval currently records consent only. It does not start paid image/video generation. Higgsfield generation, voice generation, FFmpeg rendering, storage uploads, retries, and QA automation must be connected and tested before production use.

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to a PostgreSQL database.
3. Set `FACTORY_API_KEY` to a random secret with at least 32 characters.
4. Run `npm install`.
5. Run `npm start`.

Health check: `GET /health`.

## API

All routes under `/api` require header `x-factory-api-key`.

Create project:

```http
POST /api/projects
Content-Type: application/json
x-factory-api-key: YOUR_SECRET
```

```json
{
  "topic": "A child learns to apologize after making a mistake",
  "ageRange": "6-8",
  "style": "3d",
  "durationSeconds": 60,
  "aspectRatio": "9:16",
  "characterMode": "new",
  "languages": ["ar", "en"],
  "dailyTarget": 3
}
```

Approve after reviewing the story and storyboard:

```http
POST /api/projects/PROJECT_UUID/approve
x-factory-api-key: YOUR_SECRET
```

## Render deployment

Create a Node web service with root directory `factory`, build command `npm install`, start command `npm start`. Add `DATABASE_URL`, `FACTORY_API_KEY`, and `PGSSL=true` as secret environment variables. Do not commit real credentials.

## Provider integration gate

Before enabling generation:
1. Verify the connected Higgsfield MCP tools and authentication in Claude.
2. Confirm the official API/MCP contract, accepted inputs, output URLs, job polling, errors, and billing behavior.
3. Implement the adapter using only verified operations.
4. Add per-project credit limits and retry ceilings.
5. Connect an Arabic/English TTS provider with commercial-use rights.
6. Render both language versions with FFmpeg.
7. Run QA against generated assets and the final MP4 files.

Never store provider secrets in GitHub or return them from API endpoints.
