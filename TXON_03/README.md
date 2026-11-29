# TXON Full Stack Development Internship — Task 03
## Modern Bookmark Manager Web Application

A full-stack, responsive **Bookmark Manager** web application built with **Node.js**, **Express.js**, **Vanilla JavaScript**, and **JSON file storage**. Designed with a SaaS aesthetic, purple accent theming, instant search, favorites management, and real-time persistence.

---

## 📌 Project Overview

**Project Name:** TXON_Task_3  
**Project Type:** Bookmark Manager  
**Internship Track:** Full Stack Web Development (Task 03)  
**Storage Mechanism:** Permanent local JSON file storage (`bookmarks.json` via Node.js `fs/promises`)

This application allows users to store, organize, search, and manage web links with ease. It features client-side validation, backend security checks, safe DOM manipulation to prevent XSS attacks, responsive layouts across devices, and a deletion confirmation modal.

---

## ✨ Features

- **SaaS Dashboard UI**: Clean, light layout with white cards, subtle borders, and signature purple accent (`#6558D3`).
- **Permanent JSON Storage**: Persists bookmarks to `bookmarks.json` without requiring heavy external database installations. Survives server restarts.
- **RESTful API**: Clean API architecture with `GET`, `POST`, `PUT`, and `DELETE` endpoints.
- **Real-Time Search**: Instant client-side filtering by website title or URL.
- **Favorites System**: One-click favorite and unfavorite toggle with dynamic tab filtering (`All Bookmarks` vs `Favorites`).
- **Total & Favorite Counters**: Live summary metrics updating dynamically across dashboard headers and tabs.
- **Favicon & Initials Fallback**: Automatic favicon resolution via Google Favicon service with a clean letter-avatar fallback.
- **Deletion Confirmation Modal**: Guard against accidental removals with a modal dialog.
- **Interactive Toast Notifications**: Non-blocking feedback alerts for bookmark creation, favorite toggles, and deletion.
- **Security & XSS Prevention**: Built using DOM `textContent` and safe element creation, strictly avoiding unsafe `innerHTML` injection of user data.
- **URL Sanitization & Validation**: Enforces valid `http:` and `https:` protocols, auto-prepending `https://` if protocol is omitted.
- **Responsive Layout**: Designed for mobile devices, tablets, and desktop workstations.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | HTML5, Modern CSS3 (CSS Variables, Flexbox, Grid), Vanilla JavaScript (ES6+) |
| **Backend** | Node.js, Express.js |
| **Storage** | Local JSON File (`bookmarks.json`) via `fs/promises` |
| **Icons & Typography** | SVG Vector Icons, Plus Jakarta Sans |

*Note: In accordance with project instructions, no third-party frontend frameworks (React/Next.js) or external databases (MongoDB/SQL) are used.*

---

## 📁 Project Structure

```text
TXON_Task_3/
│
├── server.js            # Express server & REST API logic (fs/promises)
├── package.json         # Project metadata and dependencies
├── bookmarks.json       # Permanent JSON storage for bookmark records
├── .gitignore           # Git ignore configuration
├── README.md            # Project documentation and guide
│
└── public/              # Frontend static assets
    ├── index.html       # Semantic HTML5 dashboard layout
    ├── style.css        # Premium SaaS stylesheet (Purple theme #6558D3)
    └── script.js        # REST client, DOM manipulation & state logic
```

---

## 🚀 Installation & Setup

### Prerequisites
Make sure you have **Node.js** (v16 or higher) installed on your system.

Check your installation:
```bash
node -v
npm -v
```

### Installation Steps

1. **Clone or Navigate to the Project Directory**:
   ```bash
   cd TXON_03
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

---

## 💻 Running the Application

Start the Express server using:

```bash
npm start
```

Or for development:
```bash
node server.js
```

Once started, open your web browser and navigate to:
```
http://localhost:3000
```

---

## 📡 REST API Documentation

| Method | Endpoint | Description | Request Body | Response |
|---|---|---|---|---|
| `GET` | `/api/bookmarks` | Fetch all saved bookmarks | None | `200 OK` + Array of bookmarks |
| `POST` | `/api/bookmarks` | Add a new bookmark | `{ "title": "GitHub", "url": "https://github.com" }` | `201 Created` + Created bookmark object |
| `PUT` | `/api/bookmarks/:id` | Update bookmark or toggle favorite | `{ "favorite": true }` or `{ "title": "New Title" }` | `200 OK` + Updated bookmark object |
| `DELETE` | `/api/bookmarks/:id` | Delete a bookmark by its unique ID | None | `200 OK` + `{ "message": "Bookmark successfully deleted." }` |

### Bookmark Data Schema

Each bookmark item stored in `bookmarks.json` follows this structure:

```json
{
  "id": "e4b6d498-323a-4efb-86bc-6e4268e37901",
  "title": "MDN Web Docs",
  "url": "https://developer.mozilla.org",
  "favorite": true,
  "createdAt": "2026-11-29T09:00:00.000Z"
}
```

---

## 📸 Screenshots

### 1. Dashboard & Add Bookmark View
> *Placeholder: Add screenshot of main dashboard showing welcome banner, metrics, form, and cards.*  
> `![Dashboard Overview](public/screenshots/dashboard.png)`

### 2. Search & Favorites Filter
> *Placeholder: Add screenshot of real-time search and favorite filtering in action.*  
> `![Search and Filter](public/screenshots/search-filter.png)`

### 3. Deletion Confirmation Modal & Toast Alerts
> *Placeholder: Add screenshot of delete confirmation modal with backdrop blur.*  
> `![Delete Confirmation](public/screenshots/delete-modal.png)`

---

## 🧪 Testing Verification Checklist

- [x] Server launches smoothly on `http://localhost:3000` via `npm start`.
- [x] Bookmarks fetch properly on page load via `GET /api/bookmarks`.
- [x] Adding a bookmark creates record with valid ID, title, URL, and timestamp via `POST /api/bookmarks`.
- [x] Toggle favorite dynamically updates JSON via `PUT /api/bookmarks/:id`.
- [x] Delete triggers custom modal and executes cleanly via `DELETE /api/bookmarks/:id`.
- [x] Real-time client-side search matches titles and URLs without page reload.
- [x] Data remains intact across server restarts in `bookmarks.json`.
- [x] Empty state handles both 0 total bookmarks and 0 search matches.
- [x] XSS protection verified using pure `textContent` and DOM nodes.

---

## 📄 License
This project was built as part of the **TXON Full Stack Web Development Internship**.
Distributed under the ISC License.
