/**
 * Bookmark Manager — Client-Side Logic
 * TXON Full Stack Development Internship - Task 03
 * Connects frontend to Express.js REST API with zero external libraries.
 */

// Global State
let bookmarks = [];
let activeFilter = 'all'; // 'all' | 'favorites'
let searchQuery = '';
let bookmarkToDelete = null;

// DOM Elements
const form = document.getElementById('addBookmarkForm');
const titleInput = document.getElementById('bookmarkTitle');
const urlInput = document.getElementById('bookmarkUrl');
const titleError = document.getElementById('titleError');
const urlError = document.getElementById('urlError');
const submitBtn = document.getElementById('submitBtn');
const submitBtnText = document.getElementById('submitBtnText');

const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const filterTabs = document.querySelectorAll('.tab-btn');

const bookmarksList = document.getElementById('bookmarksList');
const emptyState = document.getElementById('emptyState');
const emptyStateTitle = document.getElementById('emptyStateTitle');
const emptyStateText = document.getElementById('emptyStateText');

const totalCountEl = document.getElementById('totalCount');
const favCountEl = document.getElementById('favCount');
const tabAllCountEl = document.getElementById('tabAllCount');
const tabFavCountEl = document.getElementById('tabFavCount');

const toastContainer = document.getElementById('toastContainer');
const deleteModal = document.getElementById('deleteModal');
const deleteTargetTitle = document.getElementById('deleteTargetTitle');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// -------------------------------------------------------------
// Toast Notifications
// -------------------------------------------------------------
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  iconSvg.setAttribute('class', 'toast-icon');
  iconSvg.setAttribute('viewBox', '0 0 24 24');
  iconSvg.setAttribute('fill', 'none');
  iconSvg.setAttribute('stroke', 'currentColor');
  iconSvg.setAttribute('stroke-width', '2');

  if (type === 'success') {
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', '20 6 9 17 4 12');
    iconSvg.appendChild(polyline);
  } else if (type === 'error') {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', '15');
    line1.setAttribute('y1', '9');
    line1.setAttribute('x2', '9');
    line1.setAttribute('y2', '15');
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', '9');
    line2.setAttribute('y1', '9');
    line2.setAttribute('x2', '15');
    line2.setAttribute('y2', '15');
    iconSvg.appendChild(circle);
    iconSvg.appendChild(line1);
    iconSvg.appendChild(line2);
  } else {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', '12');
    line1.setAttribute('y1', '8');
    line1.setAttribute('x2', '12');
    line1.setAttribute('y2', '12');
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', '12');
    line2.setAttribute('y1', '16');
    line2.setAttribute('x2', '12.01');
    line2.setAttribute('y2', '16');
    iconSvg.appendChild(circle);
    iconSvg.appendChild(line1);
    iconSvg.appendChild(line2);
  }

  const messageSpan = document.createElement('span');
  messageSpan.className = 'toast-message';
  messageSpan.textContent = message;

  toast.appendChild(iconSvg);
  toast.appendChild(messageSpan);
  toastContainer.appendChild(toast);

  // Auto remove after 3.2s
  setTimeout(() => {
    toast.classList.add('toast-leave');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 3200);
}

// -------------------------------------------------------------
// Validation & URL Helpers
// -------------------------------------------------------------
function sanitizeAndValidateUrl(raw) {
  let trimmed = raw.trim();
  if (!trimmed) return null;

  // Prepend https:// if protocol is omitted
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }

  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.')) {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function extractDomain(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function formatDate(isoString) {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'Recently added';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return 'Recently added';
  }
}

// -------------------------------------------------------------
// API Interaction Functions
// -------------------------------------------------------------

/**
 * Fetch all bookmarks from the server
 */
async function fetchBookmarks() {
  try {
    const response = await fetch('/api/bookmarks');
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    bookmarks = await response.json();
    updateCounts();
    renderBookmarks();
  } catch (error) {
    console.error('Failed to load bookmarks:', error);
    showToast('Could not load bookmarks. Please check server.', 'error');
  }
}

/**
 * Add a new bookmark
 */
async function addBookmark(title, url) {
  // Clear field errors
  titleError.textContent = '';
  urlError.textContent = '';

  let hasError = false;
  if (!title) {
    titleError.textContent = 'Please enter a title.';
    hasError = true;
  }

  const validUrl = sanitizeAndValidateUrl(url);
  if (!validUrl) {
    urlError.textContent = 'Please enter a valid website URL (HTTP or HTTPS).';
    hasError = true;
  }

  if (hasError) return;

  // UI loading state
  submitBtn.disabled = true;
  submitBtnText.textContent = 'Adding...';

  try {
    const response = await fetch('/api/bookmarks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, url: validUrl })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to add bookmark.');
    }

    // Success: reset form and refresh list
    form.reset();
    showToast(`"${data.title}" added to bookmarks!`, 'success');
    await fetchBookmarks();
    titleInput.focus();
  } catch (error) {
    console.error('Error adding bookmark:', error);
    showToast(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtnText.textContent = 'Add Bookmark';
  }
}

/**
 * Toggle favorite status
 */
async function toggleFavorite(id, currentFavoriteStatus) {
  try {
    const response = await fetch(`/api/bookmarks/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ favorite: !currentFavoriteStatus })
    });

    const updated = await response.json();

    if (!response.ok) {
      throw new Error(updated.error || 'Failed to update favorite status.');
    }

    // Update local state and re-render
    const index = bookmarks.findIndex((bm) => bm.id === id);
    if (index !== -1) {
      bookmarks[index] = updated;
    }
    updateCounts();
    renderBookmarks();

    if (updated.favorite) {
      showToast(`Added to favorites`, 'info');
    } else {
      showToast(`Removed from favorites`, 'info');
    }
  } catch (error) {
    console.error('Favorite toggle failed:', error);
    showToast(error.message, 'error');
  }
}

/**
 * Execute deletion after confirmation
 */
async function executeDelete(id) {
  try {
    const response = await fetch(`/api/bookmarks/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to delete bookmark.');
    }

    showToast('Bookmark deleted successfully.', 'success');
    closeDeleteModal();
    await fetchBookmarks();
  } catch (error) {
    console.error('Delete failed:', error);
    showToast(error.message, 'error');
    closeDeleteModal();
  }
}

// -------------------------------------------------------------
// Counters & Summary Updates
// -------------------------------------------------------------
function updateCounts() {
  const total = bookmarks.length;
  const favorites = bookmarks.filter((bm) => bm.favorite).length;

  totalCountEl.textContent = total;
  favCountEl.textContent = favorites;
  tabAllCountEl.textContent = total;
  tabFavCountEl.textContent = favorites;
}

// -------------------------------------------------------------
// Rendering Bookmarks (Safe DOM manipulation - XSS Proof)
// -------------------------------------------------------------
function renderBookmarks() {
  // Filter by active tab
  let filtered = bookmarks.filter((bm) => {
    if (activeFilter === 'favorites') return bm.favorite;
    return true;
  });

  // Filter by search query
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter((bm) => 
      bm.title.toLowerCase().includes(query) || 
      bm.url.toLowerCase().includes(query)
    );
  }

  // Clear list safely
  bookmarksList.replaceChildren();

  // Handle empty state
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');

    if (searchQuery) {
      emptyStateTitle.textContent = 'No matching bookmarks';
      emptyStateText.textContent = `No bookmarks matched "${searchQuery}". Try a different keyword or clear search.`;
    } else if (activeFilter === 'favorites') {
      emptyStateTitle.textContent = 'No favorites yet';
      emptyStateText.textContent = 'Click the star icon on any bookmark card to add it to your favorites.';
    } else {
      emptyStateTitle.textContent = 'No bookmarks yet';
      emptyStateText.textContent = 'Save your first bookmark using the form to start building your personal web library.';
    }
    return;
  }

  emptyState.classList.add('hidden');

  // Build each card using secure DOM methods
  filtered.forEach((bookmark) => {
    const card = document.createElement('article');
    card.className = `bookmark-card ${bookmark.favorite ? 'is-favorite' : ''}`;

    // Top section
    const cardTop = document.createElement('div');
    cardTop.className = 'card-top';

    const cardIdentity = document.createElement('div');
    cardIdentity.className = 'card-identity';

    // Favicon or Letter fallback
    const faviconWrapper = document.createElement('div');
    faviconWrapper.className = 'favicon-wrapper';

    const domain = extractDomain(bookmark.url);
    const initialLetter = (bookmark.title.charAt(0) || domain.charAt(0) || 'B').toUpperCase();

    const faviconImg = document.createElement('img');
    faviconImg.className = 'favicon-img';
    faviconImg.alt = '';
    faviconImg.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
    faviconImg.onerror = () => {
      // Fallback: replace with initial text avatar
      faviconImg.remove();
      faviconWrapper.textContent = initialLetter;
    };
    faviconWrapper.appendChild(faviconImg);

    // Card Meta (Title & Domain link)
    const cardMeta = document.createElement('div');
    cardMeta.className = 'card-meta';

    const cardTitle = document.createElement('h3');
    cardTitle.className = 'card-title';
    cardTitle.title = bookmark.title;
    cardTitle.textContent = bookmark.title; // Safe textContent

    const cardDomain = document.createElement('a');
    cardDomain.className = 'card-domain';
    cardDomain.href = bookmark.url;
    cardDomain.target = '_blank';
    cardDomain.rel = 'noopener noreferrer';
    cardDomain.title = `Visit ${domain}`;
    cardDomain.textContent = domain;

    cardMeta.appendChild(cardTitle);
    cardMeta.appendChild(cardDomain);

    cardIdentity.appendChild(faviconWrapper);
    cardIdentity.appendChild(cardMeta);

    // Action buttons (Favorite & Delete)
    const cardActions = document.createElement('div');
    cardActions.className = 'card-actions';

    // Favorite Button
    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = `icon-btn fav-btn ${bookmark.favorite ? 'active' : ''}`;
    favBtn.title = bookmark.favorite ? 'Remove from favorites' : 'Mark as favorite';
    favBtn.setAttribute('aria-label', favBtn.title);

    const favSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    favSvg.setAttribute('viewBox', '0 0 24 24');
    favSvg.setAttribute('stroke-width', '2');

    if (bookmark.favorite) {
      favSvg.setAttribute('fill', 'currentColor');
      favSvg.setAttribute('stroke', 'currentColor');
    } else {
      favSvg.setAttribute('fill', 'none');
      favSvg.setAttribute('stroke', 'currentColor');
    }

    const favPolygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    favPolygon.setAttribute('points', '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2');
    favSvg.appendChild(favPolygon);
    favBtn.appendChild(favSvg);

    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(bookmark.id, bookmark.favorite);
    });

    // Delete Button
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn delete-btn';
    delBtn.title = 'Delete bookmark';
    delBtn.setAttribute('aria-label', `Delete ${bookmark.title}`);

    const delSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    delSvg.setAttribute('viewBox', '0 0 24 24');
    delSvg.setAttribute('fill', 'none');
    delSvg.setAttribute('stroke', 'currentColor');
    delSvg.setAttribute('stroke-width', '2');

    const delPolyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    delPolyline.setAttribute('points', '3 6 5 6 21 6');
    const delPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    delPath.setAttribute('d', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2');
    delSvg.appendChild(delPolyline);
    delSvg.appendChild(delPath);
    delBtn.appendChild(delSvg);

    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDeleteModal(bookmark);
    });

    cardActions.appendChild(favBtn);
    cardActions.appendChild(delBtn);

    cardTop.appendChild(cardIdentity);
    cardTop.appendChild(cardActions);

    // Card Footer (Date added & Visit Link)
    const cardFooter = document.createElement('div');
    cardFooter.className = 'card-footer';

    const cardDate = document.createElement('div');
    cardDate.className = 'card-date';

    const clockSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    clockSvg.setAttribute('viewBox', '0 0 24 24');
    clockSvg.setAttribute('fill', 'none');
    clockSvg.setAttribute('stroke', 'currentColor');
    clockSvg.setAttribute('stroke-width', '2');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '10');
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', '12 6 12 12 16 14');
    clockSvg.appendChild(circle);
    clockSvg.appendChild(polyline);

    const dateSpan = document.createElement('span');
    dateSpan.textContent = formatDate(bookmark.createdAt);

    cardDate.appendChild(clockSvg);
    cardDate.appendChild(dateSpan);

    const visitLink = document.createElement('a');
    visitLink.className = 'visit-link';
    visitLink.href = bookmark.url;
    visitLink.target = '_blank';
    visitLink.rel = 'noopener noreferrer';
    visitLink.textContent = 'Visit';

    const externalSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    externalSvg.setAttribute('viewBox', '0 0 24 24');
    externalSvg.setAttribute('fill', 'none');
    externalSvg.setAttribute('stroke', 'currentColor');
    externalSvg.setAttribute('stroke-width', '2');
    const extPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    extPath.setAttribute('d', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6');
    const extPolyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    extPolyline.setAttribute('points', '15 3 21 3 21 9');
    const extLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    extLine.setAttribute('x1', '10');
    extLine.setAttribute('y1', '14');
    extLine.setAttribute('x2', '21');
    extLine.setAttribute('y2', '3');
    externalSvg.appendChild(extPath);
    externalSvg.appendChild(extPolyline);
    externalSvg.appendChild(extLine);

    visitLink.appendChild(externalSvg);

    cardFooter.appendChild(cardDate);
    cardFooter.appendChild(visitLink);

    card.appendChild(cardTop);
    card.appendChild(cardFooter);

    bookmarksList.appendChild(card);
  });
}

// -------------------------------------------------------------
// Modal Management
// -------------------------------------------------------------
function openDeleteModal(bookmark) {
  bookmarkToDelete = bookmark;
  deleteTargetTitle.textContent = `"${bookmark.title}"`;
  deleteModal.classList.remove('hidden');
  confirmDeleteBtn.focus();
}

function closeDeleteModal() {
  bookmarkToDelete = null;
  deleteModal.classList.add('hidden');
}

// -------------------------------------------------------------
// Event Listeners
// -------------------------------------------------------------

// Form Submission
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const url = urlInput.value.trim();
  addBookmark(title, url);
});

// Real-time input error clearing
titleInput.addEventListener('input', () => {
  if (titleError.textContent) titleError.textContent = '';
});

urlInput.addEventListener('input', () => {
  if (urlError.textContent) urlError.textContent = '';
});

// Search input handling
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value.trim();
  clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
  renderBookmarks();
});

clearSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchQuery = '';
  clearSearchBtn.style.display = 'none';
  searchInput.focus();
  renderBookmarks();
});

// Filter Tabs (All vs Favorites)
filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    filterTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    activeFilter = tab.getAttribute('data-filter');
    renderBookmarks();
  });
});

// Delete Modal buttons
cancelDeleteBtn.addEventListener('click', closeDeleteModal);

confirmDeleteBtn.addEventListener('click', () => {
  if (bookmarkToDelete) {
    executeDelete(bookmarkToDelete.id);
  }
});

// Close modal on backdrop click
deleteModal.addEventListener('click', (e) => {
  if (e.target === deleteModal) {
    closeDeleteModal();
  }
});

// Keyboard navigation (Escape key closes modal)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !deleteModal.classList.contains('hidden')) {
    closeDeleteModal();
  }
});

// -------------------------------------------------------------
// Initialize App
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  fetchBookmarks();
});
