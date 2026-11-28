# Kids 3D Video Factory — Production Profile

Status: design approved; implementation and live provider tests are still pending.

## Approved defaults

- Audience: children ages 3–12. Each story must declare a narrower target band (3–5, 6–8, or 9–12) before scripting.
- Visual style: consistent stylized 3D animation.
- Runtime: exactly 60 seconds per language version.
- Frame: vertical 9:16, target export 1080x1920.
- Deliverables: two separate MP4 files per story: Arabic voiceover and English voiceover.
- Throughput target: three story projects per day (six language-version exports).
- Approval mode: one required human approval after story, character references, and storyboard; no paid video generation before approval.
- Characters: recurring core cast plus story-specific supporting characters.

## Production stages

1. Intake: accept one topic; create a project ID and record the topic.
2. Story: choose an age band, learning objective, emotional arc, child-safe conflict, resolution, and a final question.
3. Pre-production: generate character bible, environment bible, and a timed 12-shot storyboard (approximately five seconds per shot).
4. Approval gate: present the story, character references, storyboard, and estimated generation cost. Pause until explicit approval.
5. Asset generation: generate/confirm character and environment references, then generate video shots through a verified provider integration.
6. Audio: produce Arabic and English voice tracks separately; localize phrasing rather than literal word-for-word translation.
7. Assembly: combine shots, voice, music, sound effects, and captions; export separate Arabic and English vertical MP4s.
8. QA: inspect runtime, aspect ratio, resolution, audio intelligibility, subtitle timing, character continuity, age suitability, and safety. Retry only failed shots within a configured credit cap.
9. Delivery: provide both MP4s, thumbnail, captions, prompts, generation log, and QA report.

## Skill responsibilities

- AI Film Director: production orchestration, pacing, shot intent, and delivery checklist.
- Banana Pro Director: recurring character identity references and visual consistency.
- Cinema Worldbuilder: environment design, shot breakdown, and video prompts.
- Video QA: continuity, technical quality, child-safety, and release checks.

Skills provide instructions and prompt workflows; they do not themselves guarantee that images or videos are generated. Actual generation requires working provider tools, valid authentication, sufficient credits, and any required user permissions.

## Proposed technical architecture

- Claude: conversational intake, story review, approval interface, and orchestration through supported tools.
- GitHub repository: source code, skill files, prompt templates, configuration examples, and workflow definitions. Never commit API keys or tokens.
- Render web service / worker: durable job orchestration and background processing, once implemented.
- PostgreSQL: project metadata, job states, approvals, asset references, generation attempts, and QA results.
- Object storage: generated images, clips, voice tracks, captions, and final MP4s. Do not store large media files in Git.
- Higgsfield: image/video generation only through provider capabilities verified in the connected account and documented API/MCP actions.
- FFmpeg: deterministic assembly, audio mixing, subtitles, and export.
- Voice provider: select after testing Arabic and English voices, commercial usage rights, API access, and pricing.

## Approval and cost controls

- No video-generation jobs before approval.
- Show estimated credits/cost before approval when provider pricing is available; otherwise mark the estimate unknown.
- Set per-project generation and retry limits in configuration.
- Never silently purchase credits or upgrade a subscription.
- Keep a generation ledger with provider, model, prompt, timestamp, asset ID, and credits/cost when available.
- If a provider has no supported API action for a required operation, stop and request the required manual step; do not claim automation.

## Acceptance test before production rollout

Run one complete sample topic through the system:
- approval gate blocks generation until approved;
- two separate language versions are exported;
- each version is 60 seconds, 9:16, and 1080x1920;
- recurring character appearance remains consistent;
- QA report records pass/fail and retries;
- actual provider usage and cost are logged.

Only after this test passes should the system be scheduled for three topics per day.

## Implementation order

1. Inspect existing repository skills and current integration notes.
2. Verify the exact Higgsfield connector/API operations available to this account.
3. Build a minimal project/job state machine and approval gate.
4. Add provider adapters only for documented, working operations.
5. Add Arabic/English voice generation and FFmpeg assembly.
6. Deploy the worker and database/storage configuration on Render.
7. Run the acceptance test, measure cost and throughput, then enable the daily target.
