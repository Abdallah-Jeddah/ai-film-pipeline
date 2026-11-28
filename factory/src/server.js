import "dotenv/config";
import crypto from "node:crypto";
import express from "express";
import helmet from "helmet";
import pg from "pg";
import { z } from "zod";

const { Pool } = pg;
const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "32kb" }));

const PORT = Number(process.env.PORT || 10000);
const API_KEY = process.env.FACTORY_API_KEY || "";
const DATABASE_URL = process.env.DATABASE_URL || "";

if (!DATABASE_URL) throw new Error("DATABASE_URL is required.");
if (API_KEY.length < 32) throw new Error("FACTORY_API_KEY must be at least 32 characters.");

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: false } : undefined,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

const projectInput = z.object({
  topic: z.string().trim().min(5).max(500),
  ageRange: z.enum(["3-5", "6-8", "9-12", "mixed"]).default("mixed"),
  style: z.literal("3d").default("3d"),
  durationSeconds: z.literal(60).default(60),
  aspectRatio: z.literal("9:16").default("9:16"),
  characterMode: z.literal("new").default("new"),
  languages: z.array(z.enum(["ar", "en"])).length(2).default(["ar", "en"]),
  dailyTarget: z.number().int().min(1).max(3).default(3)
});

function requireApiKey(req, res, next) {
  const supplied = req.header("x-factory-api-key") || "";
  const expected = Buffer.from(API_KEY);
  const actual = Buffer.from(supplied);
  const valid = actual.length === expected.length &&
    crypto.timingSafeEqual(actual, expected);
  if (!valid) return res.status(401).json({ error: "Unauthorized" });
  next();
}

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS film_projects (
      id UUID PRIMARY KEY,
      topic TEXT NOT NULL,
      age_range TEXT NOT NULL,
      style TEXT NOT NULL DEFAULT '3d',
      duration_seconds INTEGER NOT NULL DEFAULT 60,
      aspect_ratio TEXT NOT NULL DEFAULT '9:16',
      character_mode TEXT NOT NULL DEFAULT 'new',
      languages JSONB NOT NULL DEFAULT '["ar","en"]'::jsonb,
      daily_target INTEGER NOT NULL DEFAULT 3,
      status TEXT NOT NULL DEFAULT 'pending_approval',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      approved_at TIMESTAMPTZ
    )
  `);
}

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      ok: true,
      database: "connected",
      generation: "disabled_until_provider_adapter_is_verified"
    });
  } catch {
    res.status(503).json({ ok: false, database: "unavailable" });
  }
});

app.use("/api", requireApiKey);

app.post("/api/projects", async (req, res, next) => {
  try {
    const parsed = projectInput.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid project input", details: parsed.error.flatten() });
    }
    const p = parsed.data;
    const id = crypto.randomUUID();
    const result = await pool.query(
      `INSERT INTO film_projects
       (id, topic, age_range, style, duration_seconds, aspect_ratio, character_mode, languages, daily_target)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [id, p.topic, p.ageRange, p.style, p.durationSeconds, p.aspectRatio,
       p.characterMode, JSON.stringify(p.languages), p.dailyTarget]
    );
    res.status(201).json({ project: result.rows[0], nextStep: "Prepare story and storyboard for human approval." });
  } catch (error) { next(error); }
});

app.get("/api/projects/:id", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT * FROM film_projects WHERE id = $1", [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ error: "Project not found" });
    res.json({ project: result.rows[0] });
  } catch (error) { next(error); }
});

app.post("/api/projects/:id/approve", async (req, res, next) => {
  try {
    const result = await pool.query(
      `UPDATE film_projects SET status = 'approved', approved_at = NOW()
       WHERE id = $1 AND status = 'pending_approval' RETURNING *`,
      [req.params.id]
    );
    if (!result.rowCount) {
      return res.status(409).json({ error: "Project not found or is not awaiting approval." });
    }
    // Approval is recorded only. It does not trigger paid generation until
    // a verified provider adapter and cost limits have been configured.
    res.json({ project: result.rows[0], nextStep: "Awaiting verified generation worker." });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

await initializeDatabase();
app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Film Factory API listening on port ${PORT}`);
});

async function shutdown() {
  await pool.end();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);