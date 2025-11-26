// --- VARIABLES GLOBALES ---
// Array con los IDs de las 12 imágenes (de imagen1.jpg a imagen12.jpg)
const nombresImagenes = [
    'imagen1', 'imagen2', 'imagen3', 'imagen4', 'imagen5', 'imagen6',
    'imagen7', 'imagen8', 'imagen9', 'imagen10', 'imagen11', 'imagen12'
];

let arrayCartas = []; // Almacenará los objetos {nombre, parId}
let cartasVolteadas = [];
let movimientos = 0;
let paresEncontrados = 0;
let temporizador;
let tiempoInicio;
let nombreJugadorActual = "";

// Total de pares (12 cartas / 2 = 6 pares)
const TOTAL_PARES = nombresImagenes.length / 2;


// --- ELEMENTOS DEL DOM ---
const cuadriculaCartas = document.getElementById('cuadriculaCartas');
const movimientosSpan = document.getElementById('movimientos');
const tiempoSpan = document.getElementById('tiempo');
const nombreActualSpan = document.getElementById('nombreActual');

// Audio
const musicaFondo = document.getElementById('musicaFondo');
const sonidoAcierto = document.getElementById('sonidoAcierto');
const sonidoError = document.getElementById('sonidoError');

// Pantallas
const pantallaInicio = document.getElementById('pantallaInicio');
const juegoContenedor = document.getElementById('juegoContenedor');
const pantallaRanking = document.getElementById('pantallaRanking');
const listaRanking = document.getElementById('listaRanking');


// --- FUNCIONES DE INICIALIZACIÓN ---

function asignarPares() {
    // Asignamos a cada imagen un 'parId' basado en su índice (1:2 => par 1; 3:4 => par 2, etc.)
    arrayCartas = nombresImagenes.map((nombre, index) => {
        // index + 1 es el número de la imagen (1 a 12).
        // Math.ceil((index + 1) / 2) calcula el ID del par:
        // (1/2)=0.5 -> ceil(0.5)=1 ; (2/2)=1 -> ceil(1)=1
        // (3/2)=1.5 -> ceil(1.5)=2 ; (4/2)=2 -> ceil(2)=2
        const parId = Math.ceil((index + 1) / 2);
        return { nombre, parId };
    });
}

function mezclarCartas() {
    // Algoritmo de Fisher-Yates para mezclar el array de objetos
    for (let i = arrayCartas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arrayCartas[i], arrayCartas[j]] = [arrayCartas[j], arrayCartas[i]];
    }
}

function crearTablero() {
    cuadriculaCartas.innerHTML = ''; 
    asignarPares(); 
    mezclarCartas();

    arrayCartas.forEach(cartaData => {
        const carta = document.createElement('div');
        carta.classList.add('carta');
        // Usamos el 'parId' como identificador para la comprobación
        carta.dataset.parId = cartaData.parId; 
        
        // El 'data-nombre' se usa solo para cargar la imagen correcta
        carta.dataset.nombre = cartaData.nombre; 

        // Reverso 
        const reverso = document.createElement('div');
        reverso.classList.add('reverso-carta');
        // NOTA: Verifica que esta ruta y extensión sean correctas
        reverso.innerHTML = `<img src="reverso.jpg" alt="Reverso de la carta">`;

        // Cara 
        const cara = document.createElement('div');
        cara.classList.add('cara-carta');
        // NOTA: La imagen se carga como "imagen1.jpg", "imagen2.jpg", etc.
        cara.innerHTML = `<img src="${cartaData.nombre}.jpg" alt="${cartaData.nombre}">`;

        carta.appendChild(reverso);
        carta.appendChild(cara);
        carta.addEventListener('click', manejarVolteo);
        cuadriculaCartas.appendChild(carta);
    });
}

function reiniciarJuego() {
    clearInterval(temporizador);
    movimientos = 0;
    paresEncontrados = 0;
    cartasVolteadas = [];
    movimientosSpan.textContent = '0';
    tiempoSpan.textContent = '0:00';
    crearTablero();
}

// --- LÓGICA DEL JUEGO ---

function manejarVolteo(e) {
    const cartaClicada = e.currentTarget;

    // Ignorar si la carta ya está volteada, emparejada o si ya hay 2 volteadas
    if (cartaClicada.classList.contains('volteada') || 
        cartaClicada.classList.contains('emparejada') ||
        cartasVolteadas.length === 2) {
        return;
    }

    // Iniciar temporizador al primer movimiento
    if (movimientos === 0 && cartasVolteadas.length === 0) {
        iniciarTemporizador();
    }

    cartaClicada.classList.add('volteada');
    cartasVolteadas.push(cartaClicada);

    if (cartasVolteadas.length === 2) {
        movimientos++;
        movimientosSpan.textContent = movimientos;
        setTimeout(comprobarPareja, 1000); // Espera 1 segundo para comprobar
    }
}

function comprobarPareja() {
    const [carta1, carta2] = cartasVolteadas;
    
    // Comprobamos si las cartas tienen el mismo ID de pareja (parId)
    // Esto significa que imagen1 y imagen2 tienen parId=1, imagen3 y imagen4 tienen parId=2, etc.
    if (carta1.dataset.parId === carta2.dataset.parId) {
        // Acierto
        sonidoAcierto.play();
        carta1.classList.add('emparejada');
        carta2.classList.add('emparejada');
        carta1.removeEventListener('click', manejarVolteo);
        carta2.removeEventListener('click', manejarVolteo);
        paresEncontrados++;

        if (paresEncontrados === TOTAL_PARES) { 
            finalizarJuego();
        }

    } else {
        // Error
        sonidoError.play();
        // Giran de nuevo
        carta1.classList.remove('volteada');
        carta2.classList.remove('volteada');
    }

    cartasVolteadas = [];
}

// --- TEMPORIZADOR, FINALIZACIÓN Y RANKING ---

function iniciarTemporizador() {
    tiempoInicio = Date.now();
    temporizador = setInterval(() => {
        const tiempoTranscurrido = Date.now() - tiempoInicio;
        const segundos = Math.floor(tiempoTranscurrido / 1000);
        const minutos = Math.floor(segundos / 60);
        const segundosRestantes = segundos % 60;
        
        const tiempoFormateado = `${minutos}:${segundosRestantes < 10 ? '0' : ''}${segundosRestantes}`;
        tiempoSpan.textContent = tiempoFormateado;
    }, 1000);
}

function finalizarJuego() {
    clearInterval(temporizador);
    const tiempoFinalMs = Date.now() - tiempoInicio;
    
    guardarPuntuacion(nombreJugadorActual, tiempoFinalMs, movimientos);
    mostrarAlertaFin(tiempoFinalMs, movimientos);
}

function mostrarAlertaFin(tiempoMs, movimientos) {
    const segundos = Math.floor(tiempoMs / 1000);
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;
    
    alert(`¡Felicidades, ${nombreJugadorActual}!
    Has completado el juego.
    
    Tiempo total: ${minutos}m ${segundosRestantes}s
    Movimientos: ${movimientos}`);
    
    mostrarRanking();
}

function obtenerRanking() {
    const ranking = JSON.parse(localStorage.getItem('memoryRanking')) || [];
    return ranking;
}

function guardarPuntuacion(nombre, tiempo, movimientos) {
    const ranking = obtenerRanking();
    
    const nuevaPuntuacion = { nombre, tiempo, movimientos };
    ranking.push(nuevaPuntuacion);

    // Ordenar: 1. Por tiempo (ascendente), 2. Por movimientos (ascendente)
    ranking.sort((a, b) => {
        if (a.tiempo !== b.tiempo) {
            return a.tiempo - b.tiempo;
        }
        return a.movimientos - b.movimientos;
    });

    const rankingTop5 = ranking.slice(0, 5);

    localStorage.setItem('memoryRanking', JSON.stringify(rankingTop5));
}

function mostrarRanking() {
    const ranking = obtenerRanking();
    listaRanking.innerHTML = '';
    
    ranking.forEach((puntuacion, index) => {
        const segundos = Math.floor(puntuacion.tiempo / 1000);
        const minutos = Math.floor(segundos / 60);
        const segundosRestantes = segundos % 60;
        const tiempoStr = `${minutos}m ${segundosRestantes}s`;

        const li = document.createElement('li');
        li.innerHTML = `
            <span>#${index + 1} - <strong>${puntuacion.nombre}</strong></span>
            <span>Tiempo: ${tiempoStr}</span>
            <span>Mov: ${puntuacion.movimientos}</span>
        `;
        listaRanking.appendChild(li);
    });

    juegoContenedor.style.display = 'none';
    pantallaInicio.style.display = 'none';
    pantallaRanking.style.display = 'flex';
}

// --- MANEJO DE EVENTOS ---

document.getElementById('formularioJugador').addEventListener('submit', function(e) {
    e.preventDefault();
    nombreJugadorActual = document.getElementById('nombreJugador').value.trim();
    
    if (nombreJugadorActual) {
        nombreActualSpan.textContent = nombreJugadorActual;
        
        // Intentar reproducir audio tras la interacción del usuario
        musicaFondo.volume = 0.3; 
        musicaFondo.play().catch(error => {
            console.warn("Autoplay bloqueado. Haz clic para activar el audio.", error);
        });
        
        pantallaInicio.style.display = 'none';
        juegoContenedor.style.display = 'block';
        
        reiniciarJuego();
    }
});

document.getElementById('mostrarRankingBtn').addEventListener('click', mostrarRanking);
document.getElementById('ocultarRankingBtn').addEventListener('click', () => {
    pantallaRanking.style.display = 'none';
    pantallaInicio.style.display = 'flex';
});

document.getElementById('volverInicioBtn').addEventListener('click', () => {
    clearInterval(temporizador);
    juegoContenedor.style.display = 'none';
    pantallaInicio.style.display = 'flex';
});

// Inicializar la vista
document.addEventListener('DOMContentLoaded', () => {
    pantallaInicio.style.display = 'flex';
    juegoContenedor.style.display = 'none';
    pantallaRanking.style.display = 'none';
});