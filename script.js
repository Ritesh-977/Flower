// --- Canvas Setup ---
const canvas = document.getElementById('flowerCanvas');
const ctx = canvas.getContext('2d');
const instructions = document.querySelector('.instructions');
let flowers = [];
let time = 0; // Global time counter for animation

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- Helpers ---

function createPalette() {
    const h = Math.floor(Math.random() * 360);
    return {
        inner: `hsl(${h}, 100%, 70%)`,
        outer: `hsl(${h}, 80%, 40%)`,
        glow:  `hsla(${h}, 100%, 70%, 0.9)`,
        center:`hsl(${(h + 40) % 360}, 100%, 65%)`
    };
}

// Slightly dreamy background
function drawBackground() {
    const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height * 0.2,
        0,
        canvas.width / 2,
        canvas.height * 0.8,
        Math.max(canvas.width, canvas.height)
    );

    grad.addColorStop(0, '#050510');
    grad.addColorStop(0.4, '#030018');
    grad.addColorStop(1, '#000000');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * Draw a single teardrop petal with gradient + scale + opacity.
 */
function drawPetal(x, y, rotation, scale, color1, color2, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);

    const gradient = ctx.createRadialGradient(0, -8, 2, 0, -20, 38);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(0.5, color2);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.globalAlpha = alpha;
    ctx.fillStyle = gradient;

    const petalWidth = 24;
    const petalHeight = 52;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(
        -petalWidth * 0.5, -petalHeight * 0.15,
        -petalWidth * 0.9, -petalHeight * 0.8,
        0, -petalHeight
    );
    ctx.bezierCurveTo(
        petalWidth * 0.9, -petalHeight * 0.8,
        petalWidth * 0.5, -petalHeight * 0.15,
        0, 0
    );
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;
}

/**
 * Stem with mild randomness for organic feel.
 */
function drawStem(flower, currentX) {
    ctx.strokeStyle = flower.stemColor;
    ctx.lineWidth = flower.stemThickness;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(flower.stemX, canvas.height);

    ctx.bezierCurveTo(
        flower.stemX + flower.cpx1Offset,
        canvas.height - flower.height * 0.35,
        currentX + flower.cpx2Offset,
        canvas.height - flower.height * 0.75,
        currentX,
        flower.y
    );

    ctx.stroke();
}


/**
 * Draw a single flower: stem + layered petals + glowing center.
 */
function drawFlower(flower) {
    const swayOffset = Math.sin(time * flower.speed + flower.phase) * flower.swayAmount;
    const currentX = flower.baseX + swayOffset;

    // 1. Stem
    drawStem(flower, currentX);


    // 2. Petals (two layers, slightly rotating)
    const petalCount = flower.petalCount;
    const baseRotation = flower.angleOffset + time * flower.rotationSpeed;

    ctx.shadowColor = flower.glowColor;
    ctx.shadowBlur = 30;

    const angleStep = (Math.PI * 2) / petalCount;

    // Inner layer (denser, smaller)
    for (let i = 0; i < petalCount; i++) {
        const angle = baseRotation + i * angleStep;
        drawPetal(
            currentX,
            flower.y,
            angle,
            flower.size * 0.9,
            flower.colorInner,
            flower.colorOuter,
            1
        );
    }

    // Outer layer (bigger, offset angle, more transparent)
    for (let i = 0; i < petalCount; i++) {
        const angle = baseRotation + angleStep / 2 + i * angleStep;
        drawPetal(
            currentX,
            flower.y,
            angle,
            flower.size * 1.3,
            flower.colorInner,
            flower.colorOuter,
            0.65
        );
    }

    // 3. Center: glowing disc with a subtle halo
    ctx.shadowBlur = 18;
    ctx.shadowColor = flower.glowColor;
    ctx.beginPath();
    ctx.fillStyle = flower.centerColor;
    ctx.arc(currentX, flower.y, 8 * flower.size, 0, Math.PI * 2);
    ctx.fill();

    // Small highlight in the center
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.arc(currentX - 2 * flower.size, flower.y - 2 * flower.size, 3 * flower.size, 0, Math.PI * 2);
    ctx.fill();
}

// --- Animation Loop ---

function animate() {
    time += 0.02;

    drawBackground();

    flowers.forEach(drawFlower);

    requestAnimationFrame(animate);
}

animate();

// --- Click to create flowers ---

canvas.addEventListener('click', function (event) {
    instructions.style.display = 'none';

    const clickX = event.clientX;
    const clickY = event.clientY;

    const flowerY = clickY - (Math.random() * 30 - 15);
    const totalHeight = canvas.height - flowerY;
    const stemX = clickX + (Math.random() * 20 - 10);

    const palette = createPalette();
   
// Stem color — 70% green, 20% light yellow-green, 10% pure yellow
const stemRoll = Math.random();
let stemColor;

if (stemRoll < 0.70) {
    // 🌿 70% normal green
    stemColor = `hsl(${95 + Math.random() * 10}, ${60 + Math.random() * 20}%, ${28 + Math.random() * 10}%)`;
}
else if (stemRoll < 0.90) {
    // 💛 20% light green → light yellow (between green & yellow)
    const h = 80 + Math.random() * 20;  // range 80–100 hue (green-yellow zone)
    stemColor = `hsl(${h}, 75%, 55%)`;
}
else {
    // ⭐ 10% full yellow / golden stem
    stemColor = `hsl(58, 90%, 62%)`;
}



    const newFlower = {
        baseX: clickX,
        y: flowerY,
        stemX: stemX,
        height: totalHeight,

        stemThickness: 2.1 + Math.random() * 1.2,
        curvatureType: Math.random(),
        stemColor: stemColor,


        size: 0.7 + Math.random() * 0.6, // overall flower scale

        colorInner: palette.inner,
        colorOuter: palette.outer,
        glowColor: palette.glow,
        centerColor: palette.center,

        petalCount: 6 + Math.floor(Math.random() * 5), // 6–10 petals
        angleOffset: Math.random() * Math.PI,
        rotationSpeed: (Math.random() * 0.3 + 0.05) * (Math.random() < 0.5 ? 1 : -1),

        speed: 0.5 + Math.random() * 0.5,          // sway speed
        phase: Math.random() * Math.PI * 2,
        swayAmount: 5 + Math.random() * 10

        
    };
    if (newFlower.curvatureType < 0.33) {
    // Nearly straight
    newFlower.cpx1Offset = 0;
    newFlower.cpx2Offset = 0;
} else if (newFlower.curvatureType < 0.66) {
    // Slight natural bend
    newFlower.cpx1Offset = Math.random() * 20 - 10;
    newFlower.cpx2Offset = Math.random() * 20 - 10;
} else {
    // Stronger bend, S-curve style
    newFlower.cpx1Offset = Math.random() * 35 - 17;
    newFlower.cpx2Offset = Math.random() * 35 - 17;
}


    flowers.push(newFlower);
});
