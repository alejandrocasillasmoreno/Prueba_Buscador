// js/index.js

// 1. CONFIGURACIÓN
const API_KEY = '1d3779e46e52e1a6191bcd6076b0ac0a'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_PATH = 'https://image.tmdb.org/t/p/w500';

const URL_POPULARES = `${BASE_URL}/discover/movie?sort_by=popularity.desc&api_key=${API_KEY}&language=es-ES`;
const URL_BUSQUEDA = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=es-ES&query=`;

// 2. VARIABLES DE ESTADO
let paginaActual = 1;
let modoBusqueda = false; 
let terminoBusqueda = ''; 

// 3. ELEMENTOS DEL DOM
const mainContainer = document.getElementById('movieRowContainer');
const form = document.getElementById('form');
const search = document.getElementById('search');
const btnCargarMas = document.getElementById('btn-cargar-mas');
const titulo = document.getElementById('movieSectionTitle');

// 4. INICIALIZACIÓN
getPeliculas(URL_POPULARES);

// 5. FUNCIONES

async function getPeliculas(url) {
    const urlFinal = `${url}&page=${paginaActual}`;
    
    try {
        const res = await fetch(urlFinal);
        const data = await res.json();

        if (data.results.length > 0) {
            mostrarPeliculas(data.results);
            btnCargarMas.style.display = 'inline-block'; // Mostrar botón
        } else {
            // Lógica para cuando no hay resultados o se acaban
            if(paginaActual === 1) {
                mainContainer.innerHTML = '<h3>No se encontraron películas 😢</h3>';
                btnCargarMas.style.display = 'none';
            } else {
                btnCargarMas.style.display = 'none';
            }
        }
    } catch (error) {
        console.error("Error API:", error);
    }
}

function mostrarPeliculas(peliculas) {
    // IMPORTANTE: No borramos contenido (innerHTML = '') para que el botón "Cargar más" funcione añadiendo abajo
    
    peliculas.forEach(pelicula => {
        // Extraemos datos, INCLUIDO EL ID
        const { title, poster_path, vote_average, overview, id } = pelicula;

        const movieEl = document.createElement('div');
        movieEl.classList.add('movie-card');

        const imagen = poster_path ? IMG_PATH + poster_path : 'https://via.placeholder.com/200x300?text=No+Img';

        movieEl.innerHTML = `
            <img src="${imagen}" alt="${title}">
            <div class="movie-info">
                <h3>${title}</h3>
                <span class="${getClassByRate(vote_average)}">${vote_average.toFixed(1)}</span>
            </div>
            <div class="overview">
                <h4>Sinopsis</h4>
                <p>${overview ? overview : 'No disponible'}</p>
            </div>
        `;

        // EVENTO CLICK: Redirigir a detalle.html con el ID
        movieEl.addEventListener('click', () => {
            window.location.href = `detalle.html?id=${id}`;
        });

        mainContainer.appendChild(movieEl);
    });
}

function getClassByRate(vote) {
    if (vote >= 8) return 'green';
    else if (vote >= 5) return 'orange';
    else return 'red';
}

// 6. EVENTOS

// A) Buscar
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const searchTerm = search.value;

    if (searchTerm && searchTerm !== '') {
        mainContainer.innerHTML = ''; // Limpiamos pantalla
        paginaActual = 1;
        modoBusqueda = true;
        terminoBusqueda = searchTerm;
        
        titulo.innerText = `Resultados para: ${searchTerm}`;
        getPeliculas(URL_BUSQUEDA + searchTerm);
        
        search.value = '';
    } else {
        window.location.reload();
    }
});

// B) Botón Cargar Más
btnCargarMas.addEventListener('click', () => {
    paginaActual++;
    if (modoBusqueda) {
        getPeliculas(URL_BUSQUEDA + terminoBusqueda);
    } else {
        getPeliculas(URL_POPULARES);
    }
});