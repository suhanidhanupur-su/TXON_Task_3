const form = document.querySelector("#bookmarkForm");
const titleInput = document.querySelector("#title");
const urlInput = document.querySelector("#url");
const formError = document.querySelector("#formError");
const list = document.querySelector("#bookmarkList");
const count = document.querySelector("#bookmarkCount");
const template = document.querySelector("#bookmarkTemplate");
const themeButton = document.querySelector("#themeButton");

const savedTheme = localStorage.getItem("markly-theme");
if (savedTheme === "dark") document.body.classList.add("dark");

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "markly-theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
});

function displayUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "") + parsed.pathname.replace(/\/$/, "");
  } catch {
    return url;
  }
}

function renderBookmarks(bookmarks) {
  list.replaceChildren();
  count.textContent = `${bookmarks.length} saved`;

  if (!bookmarks.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No bookmarks yet. Save your first link above.";
    list.appendChild(empty);
    return;
  }

  bookmarks.forEach((bookmark) => {
    const card = template.content.cloneNode(true);
    const link = card.querySelector(".bookmark-link");
    const image = card.querySelector(".favicon img");
    const title = card.querySelector(".bookmark-title");
    const url = card.querySelector(".bookmark-url");
    const deleteButton = card.querySelector(".delete-button");

    link.href = bookmark.url;
    title.textContent = bookmark.title;
    url.textContent = displayUrl(bookmark.url);

    try {
      const host = new URL(bookmark.url).origin;
      image.src = `${host}/favicon.ico`;
      image.onerror = () => {
        image.style.display = "none";
      };
    } catch {
      image.style.display = "none";
    }

    deleteButton.setAttribute("aria-label", `Delete ${bookmark.title}`);
    deleteButton.addEventListener("click", async () => {
      const response = await fetch(`/api/bookmarks/${encodeURIComponent(bookmark.id)}`, {
        method: "DELETE"
      });
      if (response.ok) loadBookmarks();
    });

    list.appendChild(card);
  });
}

async function loadBookmarks() {
  try {
    const response = await fetch("/api/bookmarks");
    if (!response.ok) throw new Error("Could not load bookmarks");
    renderBookmarks(await response.json());
  } catch (error) {
    formError.textContent = error.message;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";

  const title = titleInput.value.trim();
  const url = urlInput.value.trim();
  if (!title || !url) {
    formError.textContent = "Please enter both a name and a URL.";
    return;
  }

  try {
    const response = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, url })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not add bookmark");
    form.reset();
    titleInput.focus();
    await loadBookmarks();
  } catch (error) {
    formError.textContent = error.message;
  }
});

loadBookmarks();
