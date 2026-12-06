const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const width = canvas.width;
const height = canvas.height;

// const offscreen = new OffscreenCanvas(256, 256);
const patternCanvas = document.getElementById('pattern');
const patternCtx = patternCanvas.getContext('2d');


for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
        if (i + j % 2 == 0) {
            patternCtx.fillStyle = '#F0F';
        } else {
            patternCtx.fillStyle = '#00F';
        }
        patternCtx.fillRect(i * 10, j * 10, 10, 10);
    }
}

let pattern = ctx.createPattern(patternCanvas, 'repeat');


ctx.clearRect(0, 0, canvas.width, canvas.height);

console.time();
ctx.fillStyle = pattern;
ctx.fillRect(0, 0, width / 2, height);
console.timeEnd();

patternCtx.fillStyle = '#0FF';
for (let i = 0; i < 4; i++) {
    patternCtx.fillRect(i * 10, i * 10, 10, 10);
}

// 元のデータを更新しても再度createPatternしないとパターンは更新されない
// pattern = ctx.createPattern(patternCanvas, 'repeat');

console.time();
ctx.fillStyle = pattern;
ctx.fillRect(width / 2, 0, width / 2, height);
console.timeEnd();
