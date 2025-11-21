const STORAGE_KEY = "bookmark_data_v1";

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return null;
  } catch (err) {
    console.error("Failed to load Bookmarks from localStorage:", err);
    return null;
  }
}

function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
  }
}

let bookmarks = loadBookmarks() || [];

let tbody = document.getElementById("tbody");
function showData() {
  tbody.innerHTML = bookmarks
    .map(
      (el, index) => `<tr>
              <td>${index + 1}</td>
              <td>${el.websiteName}</td>
              <td><a href="${escapeHtml(
                linkOrHash(el.websiteLink)
              )}" target="_blank" rel="noopener">${escapeHtml(
        el.websiteLink
      )}</a></td>
              <td class="action-buttons">
                <button class="btnEdit" onclick="showEdit(${
                  el.id
                })">Sửa</button>
                <button class="btnDelete" onclick="handleDelete(${
                  el.id
                })">Xóa</button>
              </td>
            </tr>`
    )
    .join("");
}

showData();

let bookmarkModal = document.getElementById("bookmarkModal");

let openModalBtn = document.querySelector(".cta-box");
let modalClose = document.querySelector(".modal-close");
let modalCard = document.querySelector(".modal-card");
let websiteName = document.getElementById("website-name");
let websiteLink = document.getElementById("website-link");
let btnSave = document.querySelector(".btn-save");

function openModalHandle() {
  if (!bookmarkModal) return;
  bookmarkModal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModalHandle() {
  if (!bookmarkModal) return;
  bookmarkModal.classList.remove("open");
  document.body.style.overflow = "";
  websiteName.value = "";
  websiteLink.value = "";
}

openModalBtn && openModalBtn.addEventListener("click", openModalHandle);
modalClose && modalClose.addEventListener("click", closeModalHandle);

bookmarkModal &&
  bookmarkModal.addEventListener("click", (e) => {
    if (modalCard && !modalCard.contains(e.target)) {
      closeModalHandle();
    }
  });

// ESC to close
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModalHandle();
});

btnSave.addEventListener("click", saveData);

function saveData() {
  const name = websiteName.value && websiteName.value.trim();
  let link = websiteLink.value && websiteLink.value.trim();

  if (!name || !link) {
    alert("Please provide both Website Name and URL.");
    return;
  }

  // ensure https exists
  if (!/^https?:\/\//i.test(link)) {
    link = "https://" + link;
  }

  if (editingId != null) {
    // update existing
    const idx = bookmarks.findIndex((b) => b.id === editingId);
    if (idx !== -1) {
      bookmarks[idx].websiteName = name;
      bookmarks[idx].websiteLink = link;
    }
    editingId = null;
  } else {
    const newBookMark = {
      id: Math.floor(Math.random() * 1000000),
      websiteName: name,
      websiteLink: link,
    };
    bookmarks.push(newBookMark);
  }

  save(bookmarks);
  showData();
  // reset form and close modal
  websiteName.value = "";
  websiteLink.value = "";
  closeModalHandle();
}

// helper to ensure links used in href are safe (basic)
function linkOrHash(raw) {
  try {
    if (!raw) return "#";
    return raw;
  } catch (e) {
    return "#";
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

let editingId = null;

function handleDelete(id) {
  if (!confirm("Delete this bookmark?")) return;
  bookmarks = bookmarks.filter((b) => b.id !== id);
  save(bookmarks);
  showData();
}

function showEdit(id) {
  const b = bookmarks.find((x) => x.id === id);
  if (!b) return;
  editingId = id;
  websiteName.value = b.websiteName;
  websiteLink.value = b.websiteLink;
  openModalHandle();
}
