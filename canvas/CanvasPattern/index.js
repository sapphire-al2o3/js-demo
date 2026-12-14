const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const width = canvas.width;
const height = canvas.height;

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
ctx.fillRect(0, 0, width / 2, height / 2);
console.timeEnd();

patternCtx.fillStyle = '#0FF';
for (let i = 0; i < 4; i++) {
    patternCtx.fillRect(i * 10, i * 10, 10, 10);
}

// 元のデータを更新しても再度createPatternしないとパターンは更新されない
// pattern = ctx.createPattern(patternCanvas, 'repeat');

console.time();
ctx.fillStyle = pattern;
ctx.fillRect(width / 2, 0, width / 2, height / 2);
console.timeEnd();

const offscreen = new OffscreenCanvas(2, 2);
const offscreenCtx = offscreen.getContext('2d');

const image = offscreenCtx.getImageData(0, 0, 2, 2);
const data = image.data;
for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
        let k = (i * 2 + j) * 4;
        data[k] = (i + j) % 2 === 0 ? 255 : 0;
        data[k + 1] = 255;
        data[k + 2] = 255;
        data[k + 3] = 255;
    }
}
offscreenCtx.putImageData(image, 0, 0);

pattern = ctx.createPattern(offscreen, 'repeat');

console.time('offscreen');
ctx.fillStyle = pattern;
ctx.fillRect(0, height / 2, width / 2, height / 2);
console.timeEnd('offscreen');

async function drawImageBitmap() {
    const W = 4;
    const H = 4;
    const image = new ImageData(W, H);
    const data = image.data;
    for (let i = 0; i < H; i++) {
        for (let j = 0; j < H; j++) {
            let k = (i * W + j) * 4;
            let c = (i + (j >> 1)) % 2 === 0 ? 255 : 0;
            data[k] = c;
            data[k + 1] = c;
            data[k + 2] = c;
            data[k + 3] = 255;
        }
    }

    const bitmap = await createImageBitmap(image);
    pattern = ctx.createPattern(bitmap, 'repeat');
    bitmap.close();

    // offscreen.width = W;
    // offscreen.height = H;
    // offscreenCtx.putImageData(image, 0, 0);
    // pattern = ctx.createPattern(offscreen, 'repeat');

    // ImageBitmapだと100倍くらい遅い
    // 初回描画時になにか生成している？

    // 1回描画しておけば次からは変わらない速度になる
    // ctx.fillStyle = pattern;
    // ctx.fillRect(width / 2, height / 2, W, H);

    console.time('imagebitmap');
    ctx.fillStyle = pattern;
    ctx.fillRect(width / 2, height / 2, width / 2, height / 2);
    console.timeEnd('imagebitmap');
}

drawImageBitmap();
