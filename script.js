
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
