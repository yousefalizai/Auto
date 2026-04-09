const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const uiSpeed = document.getElementById('speed');
const uiGear = document.getElementById('gear');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- CONFIG ---
const FRICTION = 0.985;
const ACCEL = 0.25;
const BRAKE = 0.6;
const STEER_SPEED = 0.045;
const MAX_SPEED = 15;

// --- STATE ---
const keys = { w: false, a: false, s: false, d: false, l: true };
const car = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    angle: 0,
    speed: 0,
    width: 60,   // Vergrößert
    height: 130, // Vergrößert
    steering: 0,
    color: '#ff0000'
};

const pedestrians = [];
for (let i = 0; i < 20; i++) {
    pedestrians.push({
        x: Math.random() * 4000 - 2000,
        y: Math.random() * 4000 - 2000,
        angle: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 0.7
    });
}

const lamps = [];
for (let x = -4000; x < 4000; x += 400) {
    for (let y = -4000; y < 4000; y += 400) {
        lamps.push({ x, y });
    }
}

// --- INPUTS (WASD + Pfeiltasten) ---
window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = true;
    if (k === 's' || e.key === 'ArrowDown') keys.s = true;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = true;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = true;
    if (k === 'l') keys.l = !keys.l;
});
window.addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') keys.w = false;
    if (k === 's' || e.key === 'ArrowDown') keys.s = false;
    if (k === 'a' || e.key === 'ArrowLeft') keys.a = false;
    if (k === 'd' || e.key === 'ArrowRight') keys.d = false;
});

// --- RENDER ---
function drawRoad() {
    const offsetX = canvas.width / 2 - car.x;
    const offsetY = canvas.height / 2 - car.y;

    // Background
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid Marks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -4000; x < 4000; x += 200) {
        ctx.moveTo(x + offsetX, -4000 + offsetY);
        ctx.lineTo(x + offsetX, 4000 + offsetY);
    }
    for (let y = -4000; y < 4000; y += 200) {
        ctx.moveTo(-4000 + offsetX, y + offsetY);
        ctx.lineTo(4000 + offsetX, y + offsetY);
    }
    ctx.stroke();

    // Street Lamps
    lamps.forEach(l => {
        const sx = l.x + offsetX;
        const sy = l.y + offsetY;
        if (sx > -100 && sx < canvas.width + 100 && sy > -100 && sy < canvas.height + 100) {
            ctx.fillStyle = '#333';
            ctx.fillRect(sx - 8, sy - 8, 16, 16);

            const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, 250);
            grad.addColorStop(0, 'rgba(255, 250, 180, 0.25)');
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.fillRect(sx - 250, sy - 250, 500, 500);
        }
    });
}

function drawPedestrians() {
    const offsetX = canvas.width / 2 - car.x;
    const offsetY = canvas.height / 2 - car.y;

    ctx.fillStyle = '#888';
    pedestrians.forEach(p => {
        const sx = p.x + offsetX;
        const sy = p.y + offsetY;
        if (sx > 0 && sx < canvas.width && sy > 0 && sy < canvas.height) {
            ctx.beginPath();
            ctx.arc(sx, sy, 10, 0, Math.PI * 2);
            ctx.fill();
        }
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        if (Math.abs(p.x) > 4000 || Math.abs(p.y) > 4000) p.angle += Math.PI;
    });
}

function drawCar() {
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(car.angle);

    // Headlights
    if (keys.l) {
        const hGrad = ctx.createRadialGradient(0, 70, 0, 0, 70, 450);
        hGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
        hGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = hGrad;
        ctx.beginPath();
        ctx.moveTo(-30, 70);
        ctx.lineTo(-120, 450);
        ctx.lineTo(120, 450);
        ctx.lineTo(30, 70);
        ctx.fill();
    }

    // Brake Lights
    if (keys.s) {
        const bGrad = ctx.createRadialGradient(0, -70, 0, 0, -70, 150);
        bGrad.addColorStop(0, 'rgba(255, 0, 0, 0.5)');
        bGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = bGrad;
        ctx.fillRect(-150, -200, 300, 300);
    }

    // Car Shadow
    ctx.shadowBlur = 20;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';

    // Car Body (Ferrari Style)
    ctx.fillStyle = car.color;
    
    // Front part
    ctx.beginPath();
    ctx.moveTo(-car.width/2, car.height/2 - 20);
    ctx.quadraticCurveTo(0, car.height/2 + 10, car.width/2, car.height/2 - 20);
    ctx.lineTo(car.width/2, -car.height/2 + 15);
    ctx.quadraticCurveTo(0, -car.height/2 - 10, -car.width/2, -car.height/2 + 15);
    ctx.closePath();
    ctx.fill();

    // Windshield
    ctx.fillStyle = 'rgba(20, 20, 20, 0.9)';
    ctx.fillRect(-car.width/2 + 8, 10, car.width - 16, 40);

    // Rear Window
    ctx.fillStyle = 'rgba(20, 20, 20, 0.9)';
    ctx.fillRect(-car.width/2 + 12, -45, car.width - 24, 30);

    // Side Mirrors
    ctx.fillStyle = car.color;
    ctx.fillRect(-car.width/2 - 8, 20, 8, 12);
    ctx.fillRect(car.width/2, 20, 8, 12);

    // Red Lights detail
    ctx.fillStyle = '#700';
    ctx.fillRect(-car.width/2 + 5, -car.height/2 + 5, 12, 6);
    ctx.fillRect(car.width/2 - 17, -car.height/2 + 5, 12, 6);
    if (keys.s) {
        ctx.fillStyle = '#f00';
        ctx.fillRect(-car.width/2 + 5, -car.height/2 + 5, 12, 6);
        ctx.fillRect(car.width/2 - 17, -car.height/2 + 5, 12, 6);
    }

    ctx.restore();
}

function update() {
    if (keys.w) car.speed += ACCEL;
    if (keys.s) car.speed -= BRAKE;
    
    car.speed *= FRICTION;
    if (Math.abs(car.speed) < 0.1) car.speed = 0;
    if (car.speed > MAX_SPEED) car.speed = MAX_SPEED;
    if (car.speed < -MAX_SPEED/2) car.speed = -MAX_SPEED/2;

    const steerTarget = keys.a ? -1 : (keys.d ? 1 : 0);
    car.steering += (steerTarget * STEER_SPEED - car.steering) * 0.12;
    
    if (Math.abs(car.speed) > 0.4) {
        const dir = car.speed > 0 ? 1 : -1;
        car.angle += car.steering * (Math.abs(car.speed) / 12) * dir;
    }

    car.x += Math.sin(car.angle) * car.speed;
    car.y -= Math.cos(car.angle) * car.speed;

    // UI
    uiSpeed.innerText = Math.abs(Math.round(car.speed * 18));
    uiGear.innerText = car.speed === 0 ? 'N' : (car.speed > 0 ? 'D' : 'R');
}

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    update();
    drawRoad();
    drawPedestrians();
    drawCar();
    requestAnimationFrame(loop);
}

loop();

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});
