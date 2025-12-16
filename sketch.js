// ===== VARIABLES GLOBALES =====
let song;
let fft;
let amplitude;
let playButton;
let volumeSlider;
let statusText;
let vizModeText;
let playing = false;
let visualizationMode = 'bars'; // 'bars', 'circles', 'wave'

// Colores neón personalizados
const colors = {
    primary: [99, 102, 241],    // Índigo
    secondary: [236, 72, 153],   // Rosa
    accent: [6, 182, 212],       // Cian
    purple: [168, 85, 247],      // Púrpura
    green: [34, 197, 94]         // Verde
};

// ===== PRELOAD: Cargar la música =====
function preload() {
    // ⚠️ IMPORTANTE: Reemplazá 'tu_musica.mp3' con el nombre de tu archivo de música
    // Asegurate de que esté en la carpeta 'assets/'
    song = loadSound('assets/tu_musica.mp3', 
        // Callback de éxito
        () => console.log('🎵 Música cargada correctamente'),
        // Callback de error
        (err) => console.error('❌ Error al cargar la música:', err)
    );
}

// ===== SETUP: Configuración inicial =====
function setup() {
    // Crear canvas dentro del contenedor
    let musicBox = select('#musicBox');
    let canvas = createCanvas(musicBox.width, 260);
    canvas.parent('musicBox');
    
    // Referencias a elementos del DOM
    playButton = select('#playButton');
    playButton.mousePressed(togglePlay);
    
    volumeSlider = select('#volumeSlider');
    volumeSlider.input(updateVolume);
    
    statusText = select('#statusText');
    vizModeText = select('#vizMode');
    
    // Configurar botones de visualización
    let vizButtons = selectAll('.viz-btn');
    vizButtons.forEach(btn => {
        btn.mousePressed(() => changeVisualization(btn));
    });
    
    // Inicializar análisis de frecuencia
    fft = new p5.FFT(0.8, 128);
    amplitude = new p5.Amplitude();
    
    if (song) {
        fft.setInput(song);
        amplitude.setInput(song);
        song.setVolume(0.5);
    }
    
    // Configuración de dibujo
    colorMode(RGB);
    rectMode(CENTER);
}

// ===== DRAW: Bucle principal de animación =====
function draw() {
    // Fondo con efecto degradado
    drawBackground();
    
    // Obtener datos de frecuencia
    let spectrum = fft.analyze();
    let waveform = fft.waveform();
    let level = amplitude.getLevel();
    
    // Dibujar según el modo de visualización
    switch(visualizationMode) {
        case 'bars':
            drawBars(spectrum, level);
            break;
        case 'circles':
            drawCircles(spectrum, level);
            break;
        case 'wave':
            drawWave(waveform, level);
            break;
    }
    
    // Efecto de brillo en los bordes cuando hay música
    if (playing && level > 0.01) {
        drawGlowEffect(level);
    }
}

// ===== FUNCIONES DE VISUALIZACIÓN =====

// Fondo animado
function drawBackground() {
    // Degradado de fondo
    for (let y = 0; y < height; y++) {
        let inter = map(y, 0, height, 0, 1);
        let c = lerpColor(color(15, 15, 35), color(26, 26, 62), inter);
        stroke(c);
        line(0, y, width, y);
    }
    
    // Línea de base sutil
    stroke(99, 102, 241, 30);
    strokeWeight(1);
    line(20, height - 30, width - 20, height - 30);
}

// Visualización: Barras Neón
function drawBars(spectrum, level) {
    let numBars = 32;
    let barWidth = (width - 40) / numBars;
    let spacing = 2;
    
    noStroke();
    
    for (let i = 0; i < numBars; i++) {
        let index = floor(map(i, 0, numBars, 0, spectrum.length / 2));
        let value = spectrum[index];
        let barHeight = map(value, 0, 255, 5, height - 50);
        
        // Calcular posición
        let x = 20 + i * barWidth + barWidth / 2;
        let y = height - 30;
        
        // Crear gradiente de color según la posición y frecuencia
        let hue = map(i, 0, numBars, 0, 360);
        let colorR = map(sin(hue * 0.017 + frameCount * 0.02), -1, 1, colors.primary[0], colors.secondary[0]);
        let colorG = map(sin(hue * 0.017 + frameCount * 0.02 + 2), -1, 1, colors.primary[1], colors.secondary[1]);
        let colorB = map(sin(hue * 0.017 + frameCount * 0.02 + 4), -1, 1, colors.accent[2], colors.purple[2]);
        
        // Dibujar barra con brillo
        fill(colorR, colorG, colorB, 200);
        rect(x, y - barHeight / 2, barWidth - spacing, barHeight, 4);
        
        // Efecto de brillo superior
        fill(255, 255, 255, map(value, 0, 255, 0, 100));
        rect(x, y - barHeight + 5, barWidth - spacing - 4, 10, 2);
    }
}

// Visualización: Círculos Pulsantes
function drawCircles(spectrum, level) {
    let centerX = width / 2;
    let centerY = height / 2;
    let numCircles = 8;
    
    noFill();
    strokeWeight(3);
    
    for (let i = numCircles - 1; i >= 0; i--) {
        let index = floor(map(i, 0, numCircles, 0, spectrum.length / 4));
        let value = spectrum[index];
        let radius = map(value, 0, 255, 20, min(width, height) / 2 - 20);
        radius += i * 15;
        
        // Color animado
        let colorR = map(sin(frameCount * 0.03 + i * 0.5), -1, 1, colors.primary[0], colors.secondary[0]);
        let colorG = map(cos(frameCount * 0.02 + i * 0.3), -1, 1, colors.accent[1], colors.purple[1]);
        let colorB = map(sin(frameCount * 0.04 + i * 0.7), -1, 1, colors.primary[2], colors.accent[2]);
        
        stroke(colorR, colorG, colorB, map(i, 0, numCircles, 255, 100));
        
        // Dibujar círculo con distorsión
        beginShape();
        for (let a = 0; a < TWO_PI; a += 0.1) {
            let xoff = map(cos(a + frameCount * 0.02), -1, 1, 0, 0.5);
            let yoff = map(sin(a + frameCount * 0.02), -1, 1, 0, 0.5);
            let r = radius + map(noise(xoff, yoff, frameCount * 0.01), 0, 1, -10, 10) * (level * 5 + 1);
            let x = centerX + r * cos(a);
            let y = centerY + r * sin(a);
            vertex(x, y);
        }
        endShape(CLOSE);
    }
    
    // Círculo central pulsante
    fill(colors.primary[0], colors.primary[1], colors.primary[2], 100 + level * 150);
    noStroke();
    let pulseSize = 30 + level * 50;
    ellipse(centerX, centerY, pulseSize, pulseSize);
}

// Visualización: Onda de Audio
function drawWave(waveform, level) {
    noFill();
    strokeWeight(3);
    
    // Onda principal
    beginShape();
    for (let i = 0; i < waveform.length; i++) {
        let x = map(i, 0, waveform.length, 20, width - 20);
        let y = map(waveform[i], -1, 1, height * 0.2, height * 0.8);
        
        // Color gradiente a lo largo de la onda
        let colorR = map(i, 0, waveform.length, colors.primary[0], colors.secondary[0]);
        let colorG = map(sin(frameCount * 0.02 + i * 0.01), -1, 1, colors.accent[1], colors.purple[1]);
        let colorB = map(i, 0, waveform.length, colors.accent[2], colors.primary[2]);
        
        stroke(colorR, colorG, colorB);
        vertex(x, y);
    }
    endShape();
    
    // Onda reflejada (efecto espejo)
    beginShape();
    for (let i = 0; i < waveform.length; i++) {
        let x = map(i, 0, waveform.length, 20, width - 20);
        let y = map(waveform[i], -1, 1, height * 0.8, height * 0.2);
        
        stroke(colors.secondary[0], colors.secondary[1], colors.secondary[2], 80);
        vertex(x, y);
    }
    endShape();
    
    // Partículas en los picos
    if (level > 0.1) {
        for (let i = 0; i < waveform.length; i += 20) {
            if (abs(waveform[i]) > 0.5) {
                let x = map(i, 0, waveform.length, 20, width - 20);
                let y = map(waveform[i], -1, 1, height * 0.2, height * 0.8);
                fill(255, 255, 255, 200);
                noStroke();
                ellipse(x, y, 6, 6);
            }
        }
    }
}

// Efecto de brillo en los bordes
function drawGlowEffect(level) {
    let glowIntensity = map(level, 0, 1, 0, 100);
    
    // Brillo superior
    for (let i = 0; i < 10; i++) {
        stroke(99, 102, 241, glowIntensity - i * 10);
        line(0, i, width, i);
    }
    
    // Brillo inferior
    for (let i = 0; i < 10; i++) {
        stroke(236, 72, 153, glowIntensity - i * 10);
        line(0, height - i, width, height - i);
    }
}

// ===== FUNCIONES DE CONTROL =====

// Alternar reproducción
function togglePlay() {
    if (!song) {
        console.error('❌ No se ha cargado ninguna canción');
        return;
    }
    
    if (playing) {
        song.pause();
        playButton.html('<span class="icon">▶️</span><span class="text">Reproducir</span>');
        playButton.removeClass('playing');
        statusText.html('⏸️ Pausado');
    } else {
        song.loop();
        playButton.html('<span class="icon">⏸️</span><span class="text">Pausar</span>');
        playButton.addClass('playing');
        statusText.html('🎵 Reproduciendo');
    }
    playing = !playing;
}

// Actualizar volumen
function updateVolume() {
    if (song) {
        let vol = volumeSlider.value();
        song.setVolume(vol);
    }
}

// Cambiar modo de visualización
function changeVisualization(btn) {
    // Quitar clase activa de todos los botones
    let allBtns = selectAll('.viz-btn');
    allBtns.forEach(b => b.removeClass('active'));
    
    // Activar el botón seleccionado
    btn.addClass('active');
    
    // Cambiar el modo
    visualizationMode = btn.attribute('data-mode');
    
    // Actualizar texto de info
    let modeNames = {
        'bars': 'Barras Neón',
        'circles': 'Círculos Pulsantes',
        'wave': 'Onda de Audio'
    };
    vizModeText.html(modeNames[visualizationMode]);
}

// Ajustar canvas al cambiar tamaño de ventana
function windowResized() {
    let musicBox = select('#musicBox');
    resizeCanvas(musicBox.width, 260);
}
