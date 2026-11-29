/**
 * TXON Full Stack Development Internship - Task 03
 * Project: Bookmark Manager
 * Backend Server - Express.js REST API with JSON Storage
 */

const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'bookmarks.json');

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Helper to safely read bookmarks from bookmarks.json using fs/promises.
 * Handles missing file, empty content, and corrupt JSON gracefully.
 */
async function readBookmarks() {
  try {
    const rawData = await fs.readFile(DATA_FILE, 'utf-8');
    const trimmed = rawData.trim();
    if (!trimmed) {
      return [];
    }
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File does not exist yet; initialize it with an empty array
      await writeBookmarks([]);
      return [];
    }
    console.error('Error reading bookmarks.json:', error.message);
    // If the file is corrupted, return empty array to prevent crashing
    return [];
  }
}

/**
 * Helper to safely write bookmarks to bookmarks.json using fs/promises.
 */
async function writeBookmarks(bookmarks) {
  try {
    const jsonString = JSON.stringify(bookmarks, null, 2);
    await fs.writeFile(DATA_FILE, jsonString, 'utf-8');
  } catch (error) {
    console.error('Error writing to bookmarks.json:', error.message);
    throw new Error('Failed to persist bookmark data.');
  }
}

/**
 * Validates and normalizes URLs. Only permits http: and https: protocols.
 * Automatically adds 'https://' if the user entered a domain without protocol.
 */
function validateAndNormalizeUrl(inputUrl) {
  if (typeof inputUrl !== 'string') return null;
  let trimmed = inputUrl.trim();
  if (!trimmed) return null;

  // If user entered www.domain.com or domain.com without protocol, default to https://
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      // Ensure hostname has at least a valid structure
      if (parsed.hostname && parsed.hostname.includes('.')) {
        return parsed.href;
      }
    }
    return null;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// REST API ENDPOINTS
// -------------------------------------------------------------

/**
 * GET /api/bookmarks
 * Fetch all bookmarks from storage.
 */
app.get('/api/bookmarks', async (req, res) => {
  try {
    const bookmarks = await readBookmarks();
    res.status(200).json(bookmarks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve bookmarks.' });
  }
});

/**
 * POST /api/bookmarks
 * Add a new bookmark. Validates title and URL.
 */
app.post('/api/bookmarks', async (req, res) => {
  try {
    const { title, url } = req.body;

    // Validate title
    const cleanTitle = typeof title === 'string' ? title.trim() : '';
    if (!cleanTitle) {
      return res.status(400).json({ error: 'Bookmark title is required.' });
    }
    if (cleanTitle.length > 120) {
      return res.status(400).json({ error: 'Title cannot exceed 120 characters.' });
    }

    // Validate URL
    const validatedUrl = validateAndNormalizeUrl(url);
    if (!validatedUrl) {
      return res.status(400).json({ error: 'A valid HTTP or HTTPS website URL is required.' });
    }

    const bookmarks = await readBookmarks();

    // Create new bookmark record
    const newBookmark = {
      id: crypto.randomUUID ? crypto.randomUUID() : `bm_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      title: cleanTitle,
      url: validatedUrl,
      favorite: false,
      createdAt: new Date().toISOString()
    };

    // Prepend to list so newest appears first
    bookmarks.unshift(newBookmark);
    await writeBookmarks(bookmarks);

    res.status(201).json(newBookmark);
  } catch (error) {
    console.error('POST /api/bookmarks error:', error);
    res.status(500).json({ error: 'Failed to save bookmark.' });
  }
});

/**
 * PUT /api/bookmarks/:id
 * Update bookmark details (e.g. favorite toggle, title, or url).
 */
app.put('/api/bookmarks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, url, favorite } = req.body;

    const bookmarks = await readBookmarks();
    const index = bookmarks.findIndex((bm) => bm.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Bookmark not found.' });
    }

    const bookmark = bookmarks[index];

    // Update favorite flag if provided
    if (typeof favorite === 'boolean') {
      bookmark.favorite = favorite;
    }

    // Update title if provided
    if (typeof title === 'string') {
      const cleanTitle = title.trim();
      if (!cleanTitle) {
        return res.status(400).json({ error: 'Bookmark title cannot be empty.' });
      }
      bookmark.title = cleanTitle;
    }

    // Update URL if provided
    if (url !== undefined) {
      const validatedUrl = validateAndNormalizeUrl(url);
      if (!validatedUrl) {
        return res.status(400).json({ error: 'A valid HTTP or HTTPS website URL is required.' });
      }
      bookmark.url = validatedUrl;
    }

    bookmarks[index] = bookmark;
    await writeBookmarks(bookmarks);

    res.status(200).json(bookmark);
  } catch (error) {
    console.error('PUT /api/bookmarks/:id error:', error);
    res.status(500).json({ error: 'Failed to update bookmark.' });
  }
});

/**
 * DELETE /api/bookmarks/:id
 * Delete a bookmark by ID.
 */
app.delete('/api/bookmarks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const bookmarks = await readBookmarks();
    const initialLength = bookmarks.length;

    const filtered = bookmarks.filter((bm) => bm.id !== id);

    if (filtered.length === initialLength) {
      return res.status(404).json({ error: 'Bookmark not found.' });
    }

    await writeBookmarks(filtered);
    res.status(200).json({ message: 'Bookmark successfully deleted.' });
  } catch (error) {
    console.error('DELETE /api/bookmarks/:id error:', error);
    res.status(500).json({ error: 'Failed to delete bookmark.' });
  }
});

// Fallback for non-existent API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Catch-all route to serve frontend for client navigation (Express 5 compatible)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

// Start the server
const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`Bookmark Manager running at http://localhost:${PORT}`);
  console.log(`Data stored permanently in: ${DATA_FILE}`);
  console.log(`===============================================`);
});

module.exports = { app, server };

