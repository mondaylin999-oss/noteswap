const searchEl = document.getElementById("search");
const courseEl = document.getElementById("course");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");
const detailEl = document.getElementById("detail");
const formEl = document.getElementById("noteForm");
const formMsg = document.getElementById("formMsg");
const resetBtn = document.getElementById("resetBtn");

let selectedId = null;

async function loadNotes() {
  const params = new URLSearchParams();
  if (searchEl.value.trim()) params.set("q", searchEl.value.trim());
  if (courseEl.value) params.set("course", courseEl.value);
  const res = await fetch("/api/notes?" + params.toString());
  const data = await res.json();
  fillCourses(data.courses);
  countEl.textContent = `${data.notes.length} of ${data.total} notes`;
  listEl.innerHTML = "";
  if (selectedId && !data.notes.some((note) => note.id === selectedId)) {
    selectedId = null;
    showEmptyDetail();
  }
  if (!data.notes.length) {
    listEl.innerHTML = `<p class="empty-board">No notes match that search.</p>`;
    return;
  }
  for (const note of data.notes) {
    const btn = document.createElement("button");
    btn.className = "card" + (note.id === selectedId ? " active" : "");
    btn.type = "button";
    btn.innerHTML = `
      <div class="card-top">
        <span class="course-chip">${escapeHtml(note.course)}</span>
        <span class="meta">${escapeHtml(note.author)} · ${escapeHtml(note.date)}</span>
      </div>
      <h3>${escapeHtml(note.title)}</h3>
      <p class="excerpt">${escapeHtml(note.body.slice(0, 140))}${note.body.length > 140 ? "…" : ""}</p>
      <div class="tags">${note.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    `;
    btn.addEventListener("click", () => showNote(note.id, { reveal: true }));
    listEl.appendChild(btn);
  }
}

function fillCourses(courses) {
  const current = courseEl.value;
  courseEl.innerHTML = `<option value="">All courses</option>` + courses.map((course) => `<option value="${course}">${course}</option>`).join("");
  courseEl.value = current;
}

function showEmptyDetail() {
  detailEl.classList.add("empty");
  detailEl.innerHTML = `
    <p class="eyebrow">Reading pane</p>
    <h2>Note</h2>
    <p>Select a note to read the full text.</p>
  `;
}

async function showNote(id, options = {}) {
  selectedId = id;
  const res = await fetch("/api/notes/" + id);
  const note = await res.json();
  detailEl.classList.remove("empty");
  detailEl.innerHTML = `
    <p class="eyebrow">Reading pane</p>
    <div class="detail-top">
      <span class="course-chip">${escapeHtml(note.course)}</span>
      <span class="meta">${escapeHtml(note.author)} · ${escapeHtml(note.date)}</span>
    </div>
    <h2>${escapeHtml(note.title)}</h2>
    <p class="note-body">${escapeHtml(note.body)}</p>
    <div class="tags">${note.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
  `;
  await loadNotes();
  if (options.reveal) revealDetail();
}

function revealDetail() {
  const rect = detailEl.getBoundingClientRect();
  const titleInView = rect.top >= 0 && rect.top < window.innerHeight - 96;
  if (!titleInView) {
    detailEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(formEl).entries());
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    formMsg.className = "msg error";
    formMsg.textContent = data.error || "Could not save the note.";
    return;
  }
  formEl.reset();
  formMsg.className = "msg success";
  formMsg.textContent = "Note posted to the board.";
  selectedId = data.id;
  await showNote(data.id);
});

resetBtn.addEventListener("click", async () => {
  await fetch("/api/reset", { method: "POST" });
  selectedId = null;
  showEmptyDetail();
  formMsg.className = "msg";
  formMsg.textContent = "";
  await loadNotes();
});

searchEl.addEventListener("input", loadNotes);
courseEl.addEventListener("change", loadNotes);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function boot() {
  if (globalThis.__staticReady) {
    await globalThis.__staticReady;
  }
  await loadNotes();
}

boot();
