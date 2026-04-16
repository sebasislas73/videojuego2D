const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const TOTAL = 25;
let objetos = [];
let contador = 0;

const img = new Image();
img.src = "assets/objeto.png";

// Sistema de velocidades
const velocidades = [
    { nombre: "Lenta", multiplicador: 0.5, clase: "text-success" },
    { nombre: "Normal", multiplicador: 1, clase: "text-info" },
    { nombre: "Rápida", multiplicador: 2, clase: "text-warning" },
    { nombre: "Caos", multiplicador: 4, clase: "text-danger" }
];
let estadoVelocidad = 1; // Inicia en "Normal" (índice 1)

// Función que se llama al hacer clic en el botón de HUD
function cambiarVelocidad() {
    // Avanzar al siguiente estado y volver al inicio si llegamos al final
    estadoVelocidad = (estadoVelocidad + 1) % velocidades.length;
    const config = velocidades[estadoVelocidad];

    // Actualizar la interfaz
    const spanVelocidad = document.getElementById("texto-velocidad");
    if (spanVelocidad) {
        spanVelocidad.textContent = config.nombre;
        // Limpiar clases anteriores y aplicar el nuevo color
        spanVelocidad.className = "ms-2 " + config.clase; 
    }
}

// Crear objetos
function crearObjeto() {
    const NUEVO_TAMANO = 50; // 🔥 Aquí cambiamos el tamaño (antes era 30)

    return {
        x: Math.random() * (canvas.width - NUEVO_TAMANO), // Evita que nazcan fuera del borde derecho
        y: Math.random() * (canvas.height - NUEVO_TAMANO), // Evita que nazcan fuera del borde inferior
        dx: (Math.random() - 0.5) * 2,
        dy: (Math.random() - 0.5) * 2,
        size: NUEVO_TAMANO // Se asigna el nuevo tamaño
    };
}

// Inicializar
for (let i = 0; i < TOTAL; i++) {
    objetos.push(crearObjeto());
}

// Dibujar
function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    objetos.forEach(obj => {
        ctx.drawImage(img, obj.x, obj.y, obj.size, obj.size);
    });
}

// Movimiento
function mover() {
    const mult = velocidades[estadoVelocidad].multiplicador; // Obtenemos el multiplicador actual

    objetos.forEach(obj => {
        // Aplicamos el multiplicador al movimiento real
        obj.x += obj.dx * mult;
        obj.y += obj.dy * mult;

        // Rebote paredes
        if (obj.x < 0 || obj.x > canvas.width - obj.size) {
            obj.dx *= -1;
            // Corrección de posición: evita que se queden atorados en los bordes a altas velocidades
            if (obj.x < 0) obj.x = 0;
            if (obj.x > canvas.width - obj.size) obj.x = canvas.width - obj.size;
        }
        
        if (obj.y < 0 || obj.y > canvas.height - obj.size) {
            obj.dy *= -1;
            // Corrección de posición
            if (obj.y < 0) obj.y = 0;
            if (obj.y > canvas.height - obj.size) obj.y = canvas.height - obj.size;
        }
    });
}

// Colisiones
function colisiones() {
    for (let i = 0; i < objetos.length; i++) {
        for (let j = i + 1; j < objetos.length; j++) {

            let a = objetos[i];
            let b = objetos[j];

            let dx = a.x - b.x;
            let dy = a.y - b.y;
            let dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < a.size) {
                // INTERCAMBIO DE VELOCIDADES
                let tempDx = a.dx;
                let tempDy = a.dy;

                a.dx = b.dx;
                a.dy = b.dy;

                b.dx = tempDx;
                b.dy = tempDy;

                // Separarlos para evitar que se queden pegados
                let overlap = a.size - dist;
                let angle = Math.atan2(dy, dx);

                a.x += Math.cos(angle) * (overlap / 2);
                a.y += Math.sin(angle) * (overlap / 2);

                b.x -= Math.cos(angle) * (overlap / 2);
                b.y -= Math.sin(angle) * (overlap / 2);

                // 🔥 Animación visual (choque) adaptada al nuevo tamaño
                ctx.beginPath();
                ctx.arc(a.x + (a.size/2), a.y + (a.size/2), a.size/2, 0, Math.PI * 2); 
                ctx.fillStyle = "rgba(255, 255, 0, 0.5)"; // Amarillo semitransparente
                ctx.fill();
            }
        }
    }
}

// Click eliminar
canvas.addEventListener("click", function(e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    objetos = objetos.filter(obj => {
        if (
            mx >= obj.x && mx <= obj.x + obj.size &&
            my >= obj.y && my <= obj.y + obj.size
        ) {
            contador++;
            document.getElementById("contador").textContent = contador;
            return false; // eliminado, sin regenerar
        }
        return true;
    });

    if (objetos.length === 0) {
        const mensaje = document.getElementById("mensaje-victoria");
        if (mensaje) mensaje.style.display = "block";
    }
});
// 🔥 NUEVO: Control de la música de fondo
function toggleMusica() {
    const audio = document.getElementById("musica");
    const btnMusica = document.querySelector(".btn-musica");

    // Comprobamos si la música está pausada
    if (audio.paused) {
        audio.play(); // Reproducir
        btnMusica.innerHTML = "🔊 Música ON";
        btnMusica.classList.remove("btn-danger");
        btnMusica.classList.add("btn-success"); // Cambia el botón a verde
    } else {
        audio.pause(); // Pausar
        btnMusica.innerHTML = "🔇 Música OFF";
        btnMusica.classList.remove("btn-success");
        btnMusica.classList.add("btn-danger"); // Regresa el botón a rojo
    }
}
// Loop
function actualizar() {
    mover();
    colisiones();
    dibujar();
    requestAnimationFrame(actualizar);
}

// Iniciar
img.onload = () => {
    actualizar();
};