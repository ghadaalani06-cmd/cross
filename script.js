
const upload = document.getElementById("photo-upload");
const frame = document.querySelector(".album-frame");
const caption = document.getElementById("album-caption");
const count = document.getElementById("album-count");
const dots = document.getElementById("album-dots");
const prev = document.getElementById("prev");
const next = document.getElementById("next");

let photos = [];
let current = 0;

const DB_NAME = "GhadaCrossStitchAlbum";
const STORE = "photos";

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, {
        keyPath: "id",
        autoIncrement: true
      });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function savePhoto(file) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");

    transaction.objectStore(STORE).add({
      name: file.name,
      image: file
    });

    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

async function loadPhotos() {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readonly");
    const request = transaction.objectStore(STORE).getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function renderAlbum() {
  frame.innerHTML = "";
  dots.innerHTML = "";

  if (photos.length === 0) {
    frame.innerHTML = `
      <div class="album-empty">
        <div class="album-placeholder">🧵🌷</div>
        <p>Your handmade creations will appear here ♡</p>
      </div>
    `;

    caption.textContent = "My handmade creations";
    count.textContent = "0 / 0";
    return;
  }

  current = Math.min(current, photos.length - 1);

  const img = document.createElement("img");
  img.src = URL.createObjectURL(photos[current].image);
  img.alt = photos[current].name;
  img.className = "album-photo";

  frame.appendChild(img);

  caption.textContent = photos[current].name;
  count.textContent = `${current + 1} / ${photos.length}`;

  photos.forEach((photo, index) => {
    const dot = document.createElement("button");
    dot.className = "dot";
    dot.textContent = "•";
    dot.setAttribute("aria-label", `Show photo ${index + 1}`);

    if (index === current) dot.classList.add("active");

    dot.addEventListener("click", () => {
      current = index;
      renderAlbum();
    });

    dots.appendChild(dot);
  });
}

upload.addEventListener("change", async (event) => {
  const files = Array.from(event.target.files)
    .filter(file => file.type.startsWith("image/"));

  try {
    for (const file of files) {
      await savePhoto(file);
    }

    photos = await loadPhotos();
    current = photos.length - files.length;
    renderAlbum();

    upload.value = "";
  } catch (error) {
    alert("Unable to save photos. Please try again.");
    console.error(error);
  }
});

prev.addEventListener("click", () => {
  if (!photos.length) return;

  current = (current - 1 + photos.length) % photos.length;
  renderAlbum();
});

next.addEventListener("click", () => {
  if (!photos.length) return;

  current = (current + 1) % photos.length;
  renderAlbum();
});

loadPhotos().then(savedPhotos => {
  photos = savedPhotos;
  renderAlbum();
}).catch(console.error);

const uploadInput = document.getElementById("photo-upload");

const albumImage = document.getElementById("album-image");
const albumEmpty = document.getElementById("album-empty");
const albumCaption = document.getElementById("album-caption");
const albumCount = document.getElementById("album-count");
const dotsContainer = document.getElementById("album-dots");

const previousButton = document.getElementById("prev");
const nextButton = document.getElementById("next");

let photos = [];
let currentIndex = 0;

function renderAlbum() {

  if (photos.length === 0) {
    albumImage.hidden = true;
    albumEmpty.hidden = false;

    albumCaption.textContent = "My handmade creations";
    albumCount.textContent = "0 / 0";

    dotsContainer.innerHTML = "";
    return;
  }

  albumEmpty.hidden = true;
  albumImage.hidden = false;

  albumImage.src = photos[currentIndex].url;

  albumImage.alt =
    `Cross-stitch project ${currentIndex + 1}`;

  albumCaption.textContent =
    photos[currentIndex].name;

  albumCount.textContent =
    `${currentIndex + 1} / ${photos.length}`;

  dotsContainer.innerHTML = photos.map((photo, index) =>
    `<span class="dot ${
      index === currentIndex ? "active" : ""
    }"></span>`
  ).join("");
}

uploadInput.addEventListener("change", (event) => {

  const files = Array.from(event.target.files || []);

  files.forEach(file => {

    if (!file.type.startsWith("image/")) {
      return;
    }

    photos.push({
      url: URL.createObjectURL(file),
      name: file.name
    });

  });

  if (photos.length) {
    currentIndex = photos.length - 1;
  }

  renderAlbum();

  uploadInput.value = "";
});

previousButton.addEventListener("click", () => {

  if (!photos.length) return;

  currentIndex =
    (currentIndex - 1 + photos.length) % photos.length;

  renderAlbum();
});

nextButton.addEventListener("click", () => {

  if (!photos.length) return;

  currentIndex =
    (currentIndex + 1) % photos.length;

  renderAlbum();
});

renderAlbum();
