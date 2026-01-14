// js/detalle.js

// 1. CONFIGURACIÓN
const API_KEY = '1d3779e46e52e1a6191bcd6076b0ac0a'; 
const IMG_BASE = 'https://image.tmdb.org/t/p/original'; // Calidad Original para fondo
const IMG_POSTER = 'https://image.tmdb.org/t/p/w500';   // Calidad Media para póster
const IMG_ACTOR = 'https://image.tmdb.org/t/p/w200';    // Calidad Pequeña para actores

// 2. RECUPERAR ID
const params = new URLSearchParams(window.location.search);
const movieId = params.get('id');

// 3. INICIAR
if (!movieId) {
    window.location.href = 'index.html';
} else {
    getDetallesCompletos();
}

async function getDetallesCompletos() {
    try {
        // TRUCO: &append_to_response=credits,videos nos da actores y trailers en UNA sola llamada
        const url = `https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}&language=es-ES&append_to_response=credits,videos`;
        
        const res = await fetch(url);
        const data = await res.json();

        renderHero(data);
        renderCast(data.credits.cast);

    } catch (error) {
        console.error(error);
    }
}

function renderHero(peli) {
    // 1. Poner imagen de fondo (Hero)
    const hero = document.getElementById('hero');
    if (peli.backdrop_path) {
        hero.style.backgroundImage = `url('${IMG_BASE + peli.backdrop_path}')`;
    }

    // 2. Buscar Trailer en Youtube
    // Buscamos un video que sea "Trailer" y esté en YouTube
    const trailer = peli.videos.results.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube');
    const trailerBtn = trailer 
        ? `<a href="https://www.youtube.com/watch?v=${trailer.key}" target="_blank" class="btn-trailer">▶ Ver Trailer</a>` 
        : '';

    // 3. Generar Géneros
    const generos = peli.genres.map(g => `<span class="badge-custom">${g.name}</span>`).join(' ');

    // 4. Inyectar HTML
    const container = document.getElementById('detalle-contenido');
    
    container.innerHTML = `
        <div class="poster-container">
            <img src="${peli.poster_path ? IMG_POSTER + peli.poster_path : 'https://via.placeholder.com/300'}" alt="Poster">
        </div>

        <div class="info-container">
            <h1 class="movie-title">${peli.title}</h1>
            ${peli.tagline ? `<p class="movie-tagline">"${peli.tagline}"</p>` : ''}
            
            <div class="meta-data">
                <span class="rating">★ ${peli.vote_average.toFixed(1)}</span>
                <span>${peli.release_date.split('-')[0]}</span>
                <span>${peli.runtime} min</span>
                ${generos}
            </div>

            <p class="synopsis">${peli.overview}</p>

            ${trailerBtn}
        </div>
    `;
}

function renderCast(actores) {
    const castContainer = document.getElementById('cast-container');
    
    // Cogemos solo los primeros 10 actores
    const topActors = actores.slice(0, 15);

    if(topActors.length === 0) {
        document.querySelector('.cast-section').style.display = 'none';
        return;
    }

    let html = '';
    topActors.forEach(actor => {
        const foto = actor.profile_path ? IMG_ACTOR + actor.profile_path : 'https://via.placeholder.com/100x100?text=No+Img';
        
        html += `
            <div class="actor-card">
                <img src="${foto}" class="actor-img" alt="${actor.name}">
                <div class="actor-name">${actor.name}</div>
                <div class="character-name">${actor.character}</div>
            </div>
        `;
    });

    castContainer.innerHTML = html;
}