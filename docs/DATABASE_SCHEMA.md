# Database Schema

CommissionPrep is **local-first**. There are two storage layers:

1. **Client (source of truth):** one JSON document in `localStorage` under the key `commissionprep:v1`.
2. **Server (optional backup):** one record per anonymous sync ID. The MVP stores these as JSON files; the Postgres schema for the growth stage is below.

## 1. Client document (`schemaVersion = 1`)

```jsonc
{
  "version": 1,
  "updatedAt": 1765843200000,               // ms epoch, set on every write
  "profile": {
    "name": "",                              // optional first name, ≤ 40 chars
    "target": "both",                        // "cds" | "afcat" | "both"
    "examDate": "2027-04-12",                // ISO date or ""
    "service": "army",                       // "army" | "navy" | "airforce"
    "heightCm": 175                          // number | null
  },
  "attempts": [                              // capped at the last 500
    {
      "id": "uuid", "date": 1765843200000,
      "mode": "practice|timed|mock", "title": "AFCAT — full mock",
      "scheme": "practice|cds|afcat", "mockId": "afcat|null",
      "total": 100, "correct": 61, "wrong": 14, "skipped": 25,
      "score": 169, "max": 300, "accuracy": 81, "durationSec": 6840,
      "byTopic": { "Reasoning · Number series": { "correct": 4, "wrong": 1, "skipped": 0 } }
    }
  ],
  "mistakes": {                              // Leitner spaced-repetition notebook
    "<questionId>": {
      "q": { "id": "", "subject": "", "topic": "", "q": "", "options": ["","","",""], "a": 2, "explanation": "" },
      "box": 0,                              // 0..5, interval days [0,1,3,7,16,35]
      "wrong": 2, "due": 1765843200000, "added": 1765843200000
    }
  },
  "papers": {                                // previous-year paper tracking
    "cds-2025-II": {
      "link": "https://…",                   // optional, https only
      "attempts": [{ "date": 0, "paper": "Elementary Mathematics", "score": 72, "max": 100, "note": "" }]
    }
  },
  "syllabus": { "cds|Elementary Mathematics|Trigonometry: …": "done" },
  "fitness": {
    "logs": [{ "id": "uuid", "date": "2026-12-15", "ex": "run16", "value": 7.9, "note": "" }],   // ≤ 2000
    "body": [{ "date": "2026-12-15", "weightKg": 68.5 }]
  },
  "ssb": {
    "wat": [{ "id": "", "date": "ISO", "attempted": 55, "total": 60, "avg": 2.4, "responses": [{ "item": "Fear", "text": "" }] }],
    "srt": [ /* same shape as wat, ≤ 30 sessions */ ],
    "tat": [{ "id": "", "date": "ISO", "kind": "TAT|PPDT", "total": 12, "attempted": 12, "avg": 3.1,
              "stories": [{ "prompt": "", "characters": "", "text": "" }] }],
    "sd": { "parents": "", "teachers": "", "friends": "", "self": "", "improve": "", "date": 0 },
    "interview": { "<question text>": "<answer ≤ 4000 chars>" },
    "olq": { "Initiative": 3, "chk:doc-0": 1 }   // OLQ self-ratings and checklist ticks
  },
  "omr": {                                   // official-paper answer sheets
    "drafts": { "cds-2025-II:maths": { "answers": {"1":"a"}, "flags": {"7":1}, "series": "A", "elapsed": 600 } },
    "results": [{ "id": "cds-2025-II", "paper": "maths", "date": 0, "correct": 60, "wrong": 20, "score": 53.33, "max": 100 }]  // ≤ 200
  },
  "planner": { "hours": 3, "days": 6, "weak": ["Elementary Mathematics"], "done": { "2026-12-16:0": true } },
  "sd360": { "responses": [{ "role": "parent", "name": "", "date": 0, "ratings": { "Initiative": 4 }, "text": "" }] },  // ≤ 30
  "speak": [{ "date": 0, "kind": "interview|narration|lecturette", "prompt": "", "seconds": 90, "words": 210, "wpm": 140, "score": 72 }],  // ≤ 200
  "current": { "done": { "2026-12:3": true } },
  "settings": {
    "reminders": { "on": false, "study": "19:00", "run": "06:00" },
    "theme": "auto|light|dark",
    "sync": { "enabled": false, "id": "uuid", "key": "64 hex chars (device only)" }
  }
}
```

**Integrity rules (enforced by `normalize()`):** unknown top-level keys are dropped; wrong types fall back to defaults; arrays are capped; the version is stamped. A corrupt document never crashes the app: it falls back to defaults.

**Migrations:** bump `SCHEMA_VERSION` in `store.js` and add a step in `normalize()` that converts `vN` to `vN+1`. Exported backups from any older version can still be imported.

## 2. Server record (MVP: file `DATA_DIR/<syncId>.json`)

```jsonc
{
  "keyHash": "sha256(syncKey) hex",   // the raw key is never stored
  "createdAt": 1765843200000,
  "updatedAt": 1765843200000,
  "state": { /* client document, with settings.sync.key blanked */ }
}
```

Files are written with mode `0600` using write-to-temp-then-rename (atomic). Writes are serialised per ID. Records with an mtime older than `RETENTION_DAYS` (default 365) are purged daily.

## 3. Postgres schema (growth stage)

```sql
CREATE TABLE sync_blob (
  id          uuid PRIMARY KEY,
  key_hash    char(64)    NOT NULL,
  state       jsonb       NOT NULL,
  size_bytes  integer     GENERATED ALWAYS AS (octet_length(state::text)) STORED,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT state_size CHECK (octet_length(state::text) <= 1000000)
);
CREATE INDEX sync_blob_updated_at ON sync_blob (updated_at);  -- retention purge

-- Retention (daily)
DELETE FROM sync_blob WHERE updated_at < now() - interval '365 days';

-- Optional, for when server-side content and analytics are added:
CREATE TABLE question (
  id          text PRIMARY KEY,           -- e.g. 'gk-57'
  subject     text NOT NULL,
  topic       text NOT NULL,
  body        text NOT NULL,
  options     text[] NOT NULL CHECK (array_length(options, 1) = 4),
  answer      smallint NOT NULL CHECK (answer BETWEEN 0 AND 3),
  explanation text,
  exams       text[] NOT NULL DEFAULT '{cds,afcat}',
  status      text NOT NULL DEFAULT 'live' CHECK (status IN ('draft','live','retired')),
  reviewed_at date,
  reviewed_by text
);
CREATE INDEX question_subject_topic ON question (subject, topic) WHERE status = 'live';

-- Aggregate, anonymous item statistics (no user IDs) to find bad questions.
CREATE TABLE question_stat (
  question_id text REFERENCES question(id),
  day         date,
  shown       integer NOT NULL DEFAULT 0,
  correct     integer NOT NULL DEFAULT 0,
  PRIMARY KEY (question_id, day)
);
```
