const apiKey = "96eb04ed";
let page = 1;
let currentQuery = "";

// Enter key search
document.getElementById("search").addEventListener("keypress", e => {
  if (e.key === "Enter") searchMovies();
});

// Theme
function toggleTheme() {
  document.body.classList.toggle("dark");
}

// Voice Search
function voiceSearch() {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.onresult = function(event) {
    document.getElementById("search").value = event.results[0][0].transcript;
    searchMovies();
  };
  recognition.start();
}

// Clear
function clearSearch() {
  document.getElementById("search").value = "";
  document.getElementById("year").value = "";
  document.getElementById("type").value = "";
  document.getElementById("movies").innerHTML = "";
}

// Favorites
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

function saveFav() {
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFav();
}

function displayFav() {
  let html = "";
  favorites.forEach(m => {
    html += `<div class="col-md-2"><img src="${m.Poster}" class="img-fluid"></div>`;
  });
  document.getElementById("favorites").innerHTML = html;
}
displayFav();

function addFav(title, poster) {
  favorites.push({Title: title, Poster: poster});
  saveFav();
}

// Search Movies
async function searchMovies() {
  const q = document.getElementById("search").value;
  const y = document.getElementById("year").value;
  const t = document.getElementById("type").value;

  currentQuery = q;

  let url = `https://www.omdbapi.com/?apikey=${apiKey}&s=${q}&page=${page}`;
  if (y) url += `&y=${y}`;
  if (t) url += `&type=${t}`;

  loader.style.display = "block";
  movies.innerHTML = "";

  const res = await fetch(url);
  const data = await res.json();

  loader.style.display = "none";

  if (data.Response === "False") {
    error.innerText = data.Error;
    return;
  }

  error.innerText = "";

  data.Search.forEach(movie => {
    movies.innerHTML += `
      <div class="col-md-3 mb-4">
        <div class="card bg-dark text-white" onclick="showDetails('${movie.imdbID}')">
          <img src="${movie.Poster}" class="card-img-top">
          <div class="card-body">
            <h6>${movie.Title}</h6>
            <p>${movie.Year}</p>
            <span class="fav-btn" onclick="event.stopPropagation(); addFav('${movie.Title}','${movie.Poster}')">❤️</span>
          </div>
        </div>
      </div>
    `;
  });
}

// Pagination
function nextPage() {
  page++;
  searchMovies();
}
function prevPage() {
  if (page > 1) {
    page--;
    searchMovies();
  }
}

// Details
async function showDetails(id) {
  const res = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${apiKey}`);
  const data = await res.json();

  modalTitle.innerText = data.Title;
  modalDetails.innerText = `Year: ${data.Year} | Genre: ${data.Genre} | Rating: ${data.imdbRating}`;

  trailerLink.href = `https://www.youtube.com/results?search_query=${data.Title} trailer`;

  new bootstrap.Modal(document.getElementById("movieModal")).show();
}
