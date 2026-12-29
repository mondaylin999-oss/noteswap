const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3101;
const DATA_DIR = path.join(__dirname, "data");
const SEED = path.join(DATA_DIR, "seed.json");
const STORE = path.join(DATA_DIR, "store.json");

function load() {
  if (!fs.existsSync(STORE)) {
    fs.copyFileSync(SEED, STORE);
  }
  return JSON.parse(fs.readFileSync(STORE, "utf8"));
}

function save(data) {
  fs.writeFileSync(STORE, JSON.stringify(data, null, 2));
}

function matches(note, q, course) {
  if (course && note.course !== course) return false;
  if (!q) return true;
  const hay = [note.title, note.course, note.author, note.body, ...(note.tags || [])]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "noteswap" });
});

app.get("/api/notes", (req, res) => {
  const q = String(req.query.q || "").trim().toLowerCase();
  const course = String(req.query.course || "").trim();
  const data = load();
  const notes = data.notes.filter((note) => matches(note, q, course));
  const courses = [...new Set(data.notes.map((note) => note.course))].sort();
  res.json({ notes, courses, total: data.notes.length });
});

app.get("/api/notes/:id", (req, res) => {
  const note = load().notes.find((item) => item.id === req.params.id);
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(note);
});

app.post("/api/notes", (req, res) => {
  const title = String(req.body.title || "").trim();
  const course = String(req.body.course || "").trim().toUpperCase();
  const author = String(req.body.author || "").trim();
  const body = String(req.body.body || "").trim();
  const tags = String(req.body.tags || "")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);

  if (!title || !course || !author || !body) {
    return res.status(400).json({ error: "Title, course, author, and body are required." });
  }

  const data = load();
  const note = {
    id: "n" + Date.now(),
    title,
    course,
    author,
    date: new Date().toISOString().slice(0, 10),
    tags,
    body,
  };
  data.notes.unshift(note);
  save(data);
  res.status(201).json(note);
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED, STORE);
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NoteSwap running at http://localhost:${PORT}`);
});
