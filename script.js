
/* =========================================
   GHADA'S CROSS-STITCH ONLINE ALBUM
   Supabase Storage
========================================= */

// 1. Replace these two values with your Supabase credentials
const SUPABASE_URL = "https://ixamlnbwiloljjausfhi.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_6IET7vw0BPfNjMm0bZdyyA_AtekS37m";

const db = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const BUCKET = "cross-stitch-album";

let photos = [];
let current = 0;

async function loadAlbum() {
  const { data, error } = await db.storage
    .from(BUCKET)
    .list("", {
      limit: 1000,
      sortBy: { column: "created_at", order: "asc" }
    });

  if (error) {
    console.error(error);
    return;
  }

  photos = data.filter(file =>
    file.name && !file.name.startsWith(".")
  );

  showPhoto();
}

function showPhoto() {
  const frame = document.querySelector(".album-frame");
  const caption = document.getElementById("album-caption");
  const count = document.getElementById("album-count");
  const dots = document.getElementById("album-dots");

  frame.innerHTML = "";
  dots.innerHTML = "";

  if (!photos.length) {
    frame.innerHTML = "<p>No photos in your album yet ♡</p>";
    caption.textContent = "My handmade creations";
    count.textContent = "0 / 0";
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

  photos.forEach((item, index) => {
    const dot = document.createElement("button");
    dot.className = index === current ? "dot active" : "dot";
    dot.textContent = "•";

    dot.onclick = () => {
      current = index;
      showPhoto();
    };

    dots.appendChild(dot);
  });
}

document.getElementById("prev").onclick = () => {
  if (!photos.length) return;
  current = (current - 1 + photos.length) % photos.length;
  showPhoto();
};

document.getElementById("next").onclick = () => {
  if (!photos.length) return;
  current = (current + 1) % photos.length;
  showPhoto();
};

loadAlbum();
