# Production plan

## Fixed editorial rules

- Vertical 9:16, 60 seconds.
- 3D animation direction.
- New cast for each episode; no assumed recurring characters.
- Two independent final exports: Arabic and English.
- One manual approval gate: story, character concepts, and storyboard.
- Age-appropriate language and emotional intensity for the selected audience band.
- Educational takeaway plus one child-friendly question at the end.

## Timing template

| Time | Purpose |
|---|---|
| 0–5s | Hook |
| 5–40s | Story progression |
| 40–50s | Lesson |
| 50–60s | Question and closing |

Use 10–12 shots and adjust shot durations to total exactly 60 seconds.

## Workflow states

1. `pending_approval`: brief accepted; story and storyboard being prepared.
2. `approved`: user approved the storyboard; generation is still gated until providers are configured.
3. Future states after implementation: `generating_assets`, `generating_voice`, `rendering`, `qa_review`, `completed`, `failed`.

## Integration sequence

1. Validate Claude connector authentication and enumerate available Higgsfield tools.
2. Implement and test a Higgsfield adapter against the actual connector contract; do not assume an endpoint or undocumented API.
3. Generate still references and video shots only after approval.
4. Generate Arabic and English voice tracks separately.
5. Assemble two MP4 outputs (1080x1920 target) using FFmpeg.
6. Run automated media checks and the Video QA skill.
7. Publish only after both language versions pass.

## Release acceptance tests

- Unauthenticated API requests return 401.
- Invalid project payloads return 400.
- New project status is `pending_approval`.
- Approval changes status to `approved` exactly once.
- Approval does not call a paid provider.
- Both language exports are 60 seconds and 9:16.
- No provider credential appears in repository files or logs.
- A failed shot can be retried within a configured per-shot limit.
