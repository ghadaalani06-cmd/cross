
/* =========================================
   GHADA'S CROSS-STITCH ONLINE ALBUM
   Supabase Storage
========================================= */

// 1. Replace these two values with your Supabase credentials
const SUPABASE_URL = "https://ixamlnbwiloljjausfhi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_6IET7vw0BPfNjMm0bZdyyA_AtekS37m";

// 2. Bucket name
const BUCKET = "cross-stitch-album";

const db = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);

// 3. Album elements
const frame = document.getElementById("album-frame");
const caption = document.getElementById("album-caption");
const count = document.getElementById("album-count");
const dots = document.getElementById("album-dots");
const upload = document.getElementById("photo-upload");
const status = document.getElementById("upload-status");
const prev = document.getElementById("prev");
const next = document.getElementById("next");

let photos = [];
let current = 0;

// 4. Load photos from Supabase
async function loadPhotos() {
  status.textContent = "Loading album...";

  const { data, error } = await db.storage
    .from(BUCKET)
    .list("", {
      limit: 1000,
      sortBy: {
        column: "created_at",
        order: "asc"
      }
    });

  if (error) {
    console.error(error);
    status.textContent = "Unable to load album.";
    showEmpty();
    return;
  }

  photos = (data || []).filter(file =>
    file.name &&
    file.name !== ".emptyFolderPlaceholder"
  );

  current = Math.min(current, Math.max(photos.length - 1, 0));

  renderAlbum();
  status.textContent = "";
}

// 5. Display an empty album
function showEmpty() {
  frame.innerHTML = `
    <div class="album-empty">
      <div class="album-placeholder">🧵🌷</div>
      <p>Your handmade creations will appear here ♡</p>
    </div>
  `;

  caption.textContent = "My handmade creations";
  count.textContent = "0 / 0";
  dots.innerHTML = "";
}

// 6. Display current photo
function renderAlbum() {
  frame.innerHTML = "";
  dots.innerHTML = "";

  if (!photos.length) {
    showEmpty();
    return;
  }

  const photo = photos[current];

  const { data } = db.storage
    .from(BUCKET)
    .getPublicUrl(photo.name);

  const img = document.createElement("img");

  img.src = data.publicUrl;
  img.alt = photo.name;
  img.className = "album-photo";

  frame.appendChild(img);

  caption.textContent = photo.name;
  count.textContent = `${current + 1} / ${photos.length}`;

  photos.forEach((photo, index) => {
    const dot = document.createElement("button");

    dot.type = "button";
    dot.className = index === current
      ? "dot active"
      : "dot";

    dot.textContent = "•";
    dot.setAttribute("aria-label", `Show photo ${index + 1}`);

    dot.addEventListener("click", () => {
      current = index;
      renderAlbum();
    });

    dots.appendChild(dot);
  });
}

// 7. Upload photos online
async function uploadPhotos(files) {
  status.textContent = "Uploading photos...";

  let uploaded = 0;
  let failed = 0;

  for (const file of files) {
    if (!file.type.startsWith("image/")) {
      failed++;
      continue;
    }

    // Limit individual photo size to 10 MB
    if (file.size > 10 * 1024 * 1024) {
      failed++;
      continue;
    }

    const safeName = file.name.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    const fileName =
      Date.now() +
      "-" +
      Math.random().toString(36).slice(2) +
      "-" +
      safeName;

    const { error } = await db.storage
      .from(BUCKET)
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false
      });

    if (error) {
      console.error("Upload error:", error);
      failed++;
    } else {
      uploaded++;
    }
  }

  await loadPhotos();

  if (failed === 0) {
    status.textContent = `${uploaded} photo(s) saved successfully ♡`;
  } else {
    status.textContent =
      `${uploaded} photo(s) uploaded. ${failed} failed.`;
  }
}

// 8. Upload button
upload.addEventListener("change", async (event) => {
  const files = Array.from(event.target.files || []);

  if (!files.length) return;

  upload.disabled = true;

  try {
    await uploadPhotos(files);
    current = Math.max(photos.length - 1, 0);
    renderAlbum();
  } catch (error) {
    console.error(error);
    status.textContent = "Something went wrong during upload.";
  } finally {
    upload.disabled = false;
    upload.value = "";
  }
});

// 9. Previous photo
prev.addEventListener("click", () => {
  if (!photos.length) return;

  current = (current - 1 + photos.length) % photos.length;
  renderAlbum();
});

// 10. Next photo
next.addEventListener("click", () => {
  if (!photos.length) return;

  current = (current + 1) % photos.length;
  renderAlbum();
});

// 11. Start
loadPhotos();
