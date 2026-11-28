const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const bookmarksFile = path.join(__dirname, "bookmarks.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readBookmarks() {
  try {
    return JSON.parse(fs.readFileSync(bookmarksFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Could not read bookmarks:", error);
    }
    return [];
  }
}

function writeBookmarks(bookmarks) {
  fs.writeFileSync(bookmarksFile, JSON.stringify(bookmarks, null, 2));
}

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

app.get("/api/bookmarks", (req, res) => {
  res.json(readBookmarks());
});

app.post("/api/bookmarks", (req, res) => {
  const title = String(req.body.title || "").trim();
  const url = normalizeUrl(String(req.body.url || ""));

  if (!title || !url) {
    return res.status(400).json({ error: "A title and valid URL are required." });
  }

  const bookmarks = readBookmarks();
  const bookmark = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    title,
    url,
    createdAt: new Date().toISOString()
  };

  bookmarks.unshift(bookmark);
  writeBookmarks(bookmarks);
  res.status(201).json(bookmark);
});

app.delete("/api/bookmarks/:id", (req, res) => {
  const bookmarks = readBookmarks();
  const remaining = bookmarks.filter((bookmark) => bookmark.id !== req.params.id);

  if (remaining.length === bookmarks.length) {
    return res.status(404).json({ error: "Bookmark not found." });
  }

  writeBookmarks(remaining);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`Bookmark Manager running at http://localhost:${PORT}`);
});
