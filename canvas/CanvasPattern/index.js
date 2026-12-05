const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// const offscreen = new OffscreenCanvas(256, 256);
const patternCanvas = document.getElementById('pattern');
const patternCtx = patternCanvas.getContext('2d');

patternCtx.fillStyle = '#F0F';
for (let i = 0; i < 10; i++) {
    patternCtx.fillRect(i * 10, i * 10, 10, 10);
}

const pattern = ctx.createPattern(patternCanvas, 'repeat');


ctx.clearRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = pattern;
ctx.fillRect(0, 0, canvas.width, canvas.height);

