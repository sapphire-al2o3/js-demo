const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function loop(callback, interval) {
    let elapsed = 0,
        time = Date.now();

    const update = () => {
        const delta = Date.now() - time;
        time = Date.now();
        elapsed += delta;
        if(elapsed >= interval) {
            let n = elapsed / interval ^ 0;
            elapsed -= n * interval;
            callback(delta);
        }

        requestAnimationFrame(update);
    };

    update();
};

let keyState = [];
keyState['ArrowRight'] = 0;
keyState['ArrowLeft'] = 0;
keyState['ArrowUp'] = 0;
keyState['ArrowDown'] = 0;
keyState['Space'] = 0;
keyState['Enter'] = 0;
document.addEventListener('keydown', e => {
    if (e.code in keyState) {
        keyState[e.code] = 1;
        e.preventDefault();
    }
}, false);

document.addEventListener('keyup', e => {
    if (e.code in keyState) {
        keyState[e.code] = 0;
        e.preventDefault();
    }
}, false);

function resetKey() {
    for (let key in keyState) {
        keyState[key] = 0;
    }
}

const W = canvas.width;
const H = canvas.height;
const T = 8;

const padW = 24;
let x = 80;
let y = 120;

const blockSize = 8;
const offset = 8;
const stageW = 12;
const stageH = 22;

const offsetX = 8;
const offsetY = -24;

const maxSpeed = 6;
const defaultSpeed = 3;

const ball = {
    x: 20,
    y: 20,
    vx: 0,
    vy: -3
};

const pad = {
    x: 80,
    y: 128
};

function decodeBlock(c) {
    const h = c & 0b11111;
    c = c >> 5;
    const w = c & 0b11111;
    c = c >> 5;
    const y = c & 0b11111;
    c = c >> 5;
    const x = c & 0b11111;
    c = c >> 5;
    const s = c & 0b11;

    return {
        s: s === 0 ? -1 : s,
        x: x * blockSize,
        y: y * blockSize + offset,
        w: w * blockSize,
        h: h * blockSize
    };
}

let stages = [];

stages.push([
    0x120c41,0x130c41,0x140c41,0x150c41,0x160c41,0x170c41,0x121041,0x131041,0x141041,0x151041,
    0x161041,0x171041,0x121c41,0x131c41,0x141c41,0x151c41,0x161c41,0x171c41,0x122041,0x132041,
    0x142041,0x152041,0x162041,0x172041,
]);
stages.push([
    0x110441,0x120441,0x130441,0x140441,0x150441,0x160441,0x170441,0x180441,0x110841,0x120841,
    0x130841,0x140841,0x150841,0x160841,0x170841,0x180841,0x110c41,0x120c41,0x130c41,0x140c41,
    0x150c41,0x160c41,0x170c41,0x180c41,0x111041,0x121041,0x131041,0x141041,0x151041,0x161041,
    0x171041,0x181041,0x111441,0x121441,0x131441,0x141441,0x151441,0x161441,0x171441,0x181441,
    0x111841,0x121841,0x131841,0x141841,0x151841,0x161841,0x171841,0x181841,0x111c41,0x121c41,
    0x131c41,0x141c41,0x151c41,0x161c41,0x171c41,0x181c41,0x112041,0x122041,0x132041,0x142041,
    0x152041,0x162041,0x172041,0x182041,0x12601,
]);
stages.push([
    0x120c41,0x130c41,0x140c41,0x150c41,0x160c41,0x170c41,0x121041,0x171041,0x121c41,0x171c41,
    0x122041,0x132041,0x142041,0x152041,0x162041,0x172041,0x31502,0x121441,0x121841,0x171441,
    0x171841,0x131021,0x139021,0x141021,0x149021,0x151021,0x159021,0x161021,0x169021,0x131c21,
    0x139c21,0x141c21,0x149c21,0x151c21,0x159c21,0x161c21,0x169c21,
]);
stages.push([
    0x212441,0x222441,0x232441,0x242441,0x252441,0x262441,0x272441,0x282441,0x211c41,0x221c41,
    0x231c41,0x241c41,0x251c41,0x261c41,0x271c41,0x281c41,0x211441,0x221441,0x231441,0x241441,
    0x251441,0x261441,0x271441,0x281441,0x210c41,0x220c41,0x230c41,0x240c41,0x250c41,0x260c41,
    0x270c41,0x280c41,0x112041,0x122041,0x132041,0x142041,0x152041,0x162041,0x172041,0x182041,
    0x111841,0x121841,0x131841,0x141841,0x151841,0x161841,0x171841,0x181841,0x111041,0x121041,
    0x131041,0x141041,0x151041,0x161041,0x171041,0x181041,
]);

const stageIndexMax = stages.length;

let block = [];

const blockNumX = 8;
const blockNumY = 8;
const blockSizeW = 16;
const blockSizeH = 8;

function initStage(index) {
    block = [];
    // if (index === 0) {
    //     for (let j = 0; j < blockNumY; j++) {
    //         for (let i = 0; i < blockNumX; i++) {
    //             block.push({
    //                 x: i * blockSizeW + 16,
    //                 y: j * blockSizeH + 24,
    //                 w: blockSizeW,
    //                 h: blockSizeH,
    //                 s: 1
    //             });
    //             console.log(1, i * blockSizeW + 16, j * blockSizeH + 24, blockSizeW, blockSizeH);
    //         }
    //     }
    //     block.push({
    //         x: 16,
    //         y: 8 * blockSizeH + 24,
    //         w: blockSizeW * 8,
    //         h: blockSizeH,
    //         s: -1
    //     });
    // }

    for (let i = 0; i < stages[index].length; i++) {
        block.push(decodeBlock(stages[index][i]));
    }
}


let frame = 0;
let pause = false;
let gameover = false;
let score = 0;
let life = 1;

const numPatterns5x6 = [
    0x1DBDEF6E,
    0x1C6318C6,
    0x1DB1999F,
    0x1DB30F6E,
    0x0EFDEFE3,
    0x3F8F0C7E,
    0x1D8F6F6E,
    0x3FB198C6,
    0x1DB76F6E,
    0x1DBDBC6E
];
const numW = 5;
const numH = 6;

function fillNum(n, x, y, size = 1) {
    let d = n;
    let charSize = size * (numW + 1);
    let k = 0;
    do {
        let p = numPatterns5x6[d % 10];
        let b = numW * numH - 1;
        for (let i = 0; i < numH; i++) {
            for (let j = 0; j < numW; j++) {
                if ((p >> b) & 1) {
                    ctx.fillRect(j * size + x - charSize * k, i * size + y, size, size);
                }
                b--;
            }
        }
        d = d / 10 ^ 0;
        k++;
    } while (d > 0)
}

const charPatterns5x6 = [
    0x1DBDFF7B,
    0x3DBF6F7E,
    0x1DBC636E,
    0x3DBDEF7E,
    0x3F8F631F,
    0x3F8F6318,
    0x1D8C6F6E,
    0x37BFEF7B,
    0x0C6318C6,
    0x0631EF6E,
    0x37BF6F7B,
    0x318C631F,
    0x23BFFF7B,
    0x27BFFF79,
    0x1DBDEF6E,
    0x3DBDEFD8,
    0x1DBDFF6F,
    0x3DBDFB7B,
    0x1F8E38FE,
    0x3E6318C6,
    0x37BDEF6E,
    0x37BDEDC4,
    0x37BFFF71,
    0x37B76F7B,
    0x37B78CC6,
    0x3E33331F
];

function fillText(s, x, y, size = 1) {
    let charSize = size * 6;

    for (let k = 0; k < s.length; k++) {
        let d = s[k].charCodeAt(0) - 'A'.charCodeAt(0);
        let p = charPatterns5x6[d];
        let b = 0;
        for (let i = 6 - 1; i >= 0; i--) {
            for (let j = 5 - 1; j >= 0; j--) {
                if ((p >> b) & 1) {
                    ctx.fillRect(j * size + x + charSize * k, i * size + y, size, size);
                }
                b++;
            }
        }
    }
}

const colors = [
    '#598000',
    '#003000',
    '#26560a'
];

const offscreen = new OffscreenCanvas(2, 2);
const offscreenCtx = offscreen.getContext('2d');

offscreenCtx.fillStyle = colors[1];
offscreenCtx.fillRect(0, 0, 1, 1);
offscreenCtx.fillRect(1, 1, 1, 1);
offscreenCtx.fillStyle = colors[2];
offscreenCtx.fillRect(0, 1, 1, 1);
offscreenCtx.fillRect(1, 0, 1, 1);

const pattern = ctx.createPattern(offscreen, 'repeat');

function drawBall() {
    const x = ball.x ^ 0;
    const y = ball.y ^ 0;
    ctx.fillStyle = colors[2];
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawBlock() {
    ctx.fillStyle = colors[1];
    for (let i = 0; i < block.length; i++) {
        if (block[i].s > 0) {
            ctx.fillRect(block[i].x, block[i].y, block[i].w, block[i].h);
        }
    }
    ctx.fillStyle = colors[2];
    for (let i = 0; i < block.length; i++) {
        if (block[i].s > 0) {
            ctx.fillRect(block[i].x, block[i].y, block[i].w - 1, block[i].h - 1);
        }
    }

    ctx.fillStyle = colors[1];
    for (let i = 0; i < block.length; i++) {
        if (block[i].s === -1) {
            ctx.fillRect(block[i].x, block[i].y, block[i].w, block[i].h);
        }
    }

    ctx.fillStyle = pattern;
    for (let i = 0; i < block.length; i++) {
        if (block[i].s === 2) {
            ctx.fillRect(block[i].x, block[i].y, block[i].w - 1, block[i].h - 1);
        }
    }
}

function drawLife() {
    ctx.fillStyle = colors[0];
    fillText('BALL', 4, 1, 1);
    fillNum(life, 32, 1, 1);
}

function drawScore() {
    ctx.fillStyle = colors[0];
    fillText('SCORE', 100, 1, 1);
    fillNum(score, 152, 1, 1);
}

function drawStage() {
    ctx.fillStyle = colors[0];
    fillText('STAGE', 52, 1, 1);
    fillNum(stageIndex + 1, 82, 1, 1);
}

function draw() {
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = colors[2];
    ctx.fillRect(0, 0, W, T);

    ctx.fillStyle = colors[1];
    
    ctx.fillRect(pad.x - padW / 2, pad.y, padW, 4);

    drawBlock();

    drawBall();
    // ctx.fillRect(ball.x, ball.y, 2, 2);

    drawScore();
    drawLife();
    drawStage();

    if (phase === 0) {
        let a = (Math.abs(startAngle - 2)  + 1) * Math.PI / 5 + Math.PI * 0.5;
        let sx = pad.x + Math.sin(a) * 8 ^ 0;
        let sy = pad.y + Math.cos(a) * 8 - 4 ^ 0;
        ctx.fillStyle = colors[1];
        ctx.fillRect(sx, sy, 1, 1);
    } else if (phase === 2) {
        ctx.fillStyle = colors[0];
        ctx.fillRect(62, 62, 34, 10);
        ctx.fillStyle = colors[2];
        fillText('CLEAR', 64, 64);
    } else if (phase === 3) {
        ctx.fillStyle = colors[0];
        ctx.fillRect(52, 62, 58, 10);
        ctx.fillStyle = colors[2];
        fillText('GAME OVER', 54, 64);
    }

    if (pause) {
        ctx.fillStyle = colors[0];
        ctx.fillRect(62, 62, 34, 10);
        ctx.fillStyle = colors[2];
        fillText('PAUSE', 64, 64);
    }
}

function reset() {
    initStage(0);
    pad.x = 80;
    pad.y = 128;
    startAngle = 0;
    phase = 0;
    score = 0;
    life = 3;
    stageIndex = 0;
}

function next() {
    stageIndex++;
    if (stageIndex >= stageIndexMax) {
        stageIndex = 0;
    }
    initStage(stageIndex);
    pad.x = 80;
    pad.y = 128;
    startAngle = 0;
    phase = 0;
}

let stageIndex = 0;
let speed = 20;
let fallCount = 0;
let vx = 4;
let phase = 0;
let startAngle = 0;

reset();

function cross(x0, y0, x1, y1) {
    return x0 * y1 - x1 * y0;
}

function segToSeg(p0, v0, p1, v1) {
    let c0 = (p1.x - p0.x) * v0.y - (p1.y - p0.y) * v0.x,
        c1 = (p1.x + v1.x - p0.x) * v0.y - (p1.y + v1.y - p0.y) * v0.x,
        c2 = (p0.x - p1.x) * v1.y - (p0.y - p1.y) * v1.x,
        c3 = (p0.x + v0.x - p1.x) * v1.y - (p0.y + v0.y - p1.y) * v1.x;
    
    let c4 = cross(v0.x, v0.y, p1.x - p0.x, p1.y - p0.y);
    let c5 = cross(v0.x, v0.y, p1.x + v1.x - p0.x, p1.y + v1.y - p0.y);
    let c6 = cross(v1.x, v1.y, p0.x - p1.x, p0.y - p1.y);
    let c7 = cross(v1.x, v1.y, p0.x + v0.x - p1.x, p0.y + v0.y - p1.y);
    return c4 * c5 < 0 && c6 * c7 < 0;

    return c0 * c1 < 0 && c2 * c3 < 0;
}

function segToSegX(p0, v0, p1, v1y) {
    let c0 = cross(v0.x, v0.y, p1.x - p0.x, p1.y - p0.y);
    let c1 = cross(v0.x, v0.y, p1.x - p0.x, p1.y + v1y - p0.y);
    let c2 = (p1.x - p0.x) * v1y;
    let c3 = (p1.x - p0.x - v0.x) * v1y;
    return c0 * c1 < 0 && c2 * c3 < 0;
}

function segToSegY(p0, v0, p1, v1x) {
    let c0 = cross(v0.x, v0.y, p1.x - p0.x, p1.y - p0.y);
    let c1 = cross(v0.x, v0.y, p1.x + v1.x - p0.x, p1.y + v1.y - p0.y);
    let c2 = v1x * (p0.y - p1.y);
    let c3 = v1x * (p0.y + v0.y - p1.y);
    return c0 * c1 < 0 && c2 * c3 < 0;
}


function interSeg(p0, v0, p1, v1) {
    let d = v0.x * v1.y - v0.y * v1.x;
    if (d === 0) {
        return -1;
    }

    d = 1 / d;

    return (v1.y * (p1.x - p0.x) - v1.x * (p1.y - p0.y)) * d;
}

function seg2Point(p, v, t) {
    return { x: p.x + v.x * t, y: p.y + v.y * t };
}

function length(x, y) {
    return Math.sqrt(x * x + y * y);
}

function length2(x, y) {
    return x * x + y * y;
}

function normalize(v, w) {
    const l = length(v.x, v.y);
    w.x /= l;
    w.y /= l;
}

function hitPad(px, py) {
    let p0 = {
        x: pad.x - padW / 2,
        y: pad.y
    };
    let v0 = {
        x: padW,
        y: 0
    };
    let p1 = {
        x: px,
        y: py
    };
    let v1 = {
        x: ball.vx,
        y: ball.vy
    };

    // return segToSeg(p0, v0, p1, v1);

    let t0 = interSeg(p0, v0, p1, v1),
        t1 = interSeg(p1, v1, p0, v0);
    
    return t0 <= 1.0 && t0 >= 0 && t1 <= 1.0 && t1 >= 0;
}

function hitBlock(px, py) {
    let p = {
        x: px,
        y: py
    };
    let v = {
        x: ball.vx,
        y: ball.vy
    };
    let p1 = { x: 0, y: 0 };
    let v1 = { x: 0, y: 0 };
    for (let i = 0; i < block.length; i++) {
        if (block[i].s !== 0) {

            if (ball.vx > 0) {
                p1.x = block[i].x;
                p1.y = block[i].y;
                v1.x = 0;
                v1.y = block[i].h;
                if (segToSeg(p, v, p1, v1)) {
                    if (block[i].s > 0) {
                        score++;
                        block[i].s--;
                    }
                    ball.x = p1.x - 0.5;
                    ball.vx *= -1;
                    return true;
                }
            } else if (ball.vx < 0) {
                p1.x = block[i].x + block[i].w;
                p1.y = block[i].y;
                v1.x = 0;
                v1.y = block[i].h;
                if (segToSeg(p, v, p1, v1)) {
                    if (block[i].s > 0) {
                        score++;
                        block[i].s--;
                    }
                    ball.x = p1.x + 0.5;
                    ball.vx *= -1;
                    return true;
                }
            }
            
            if (ball.vy > 0) {
                p1.x = block[i].x;
                p1.y = block[i].y;
                v1.x = block[i].w;
                v1.y = 0;
                if (segToSeg(p, v, p1, v1)) {
                    if (block[i].s > 0) {
                        score++;
                        block[i].s--;
                    }
                    ball.y = p1.y - 0.5;
                    ball.vy *= -1;
                    return true;
                }
            } else if (ball.vy < 0) {
                p1.x = block[i].x;
                p1.y = block[i].y + block[i].h;
                v1.x = block[i].w;
                v1.y = 0;
                if (segToSeg(p, v, p1, v1)) {
                    if (block[i].s > 0) {
                        score++;
                        block[i].s--;
                    }
                    ball.y = p1.y + 0.5;
                    ball.vy *= -1;
                    return true;
                }
            }
        }
    }

    return false;
}

function checkBlock() {
    for (let i = 0; i < block.length; i++) {
        if (block[i].s > 0) {
            return false;
        }
    }
    return true;
}

function limitSpeed() {
    let l = length(ball.vx, ball.vy);
    if (l > maxSpeed) {
        let s = maxSpeed / l;
        ball.vy = ball.vy * s;
        ball.vx = ball.vx * s;
    }
}

loop((dt) => {

    let dx = keyState['ArrowRight'] - keyState['ArrowLeft'];
    let dy = keyState['ArrowUp'] - keyState['ArrowDown'];

    
    if (phase < 2 && keyState['Enter'] > 0) {
        pause = !pause;
    }

    if (phase === 2 && keyState['Enter'] > 0) {
        resetKey();
        next();
        draw();
        return;
    }

    if (phase === 3 && keyState['Enter'] > 0) {
        resetKey();
        reset();
        draw();
        return;
    }

    if (phase == 0 && keyState['Space'] > 0) {
        phase = 1;
        let a = (Math.abs(startAngle - 2)  + 1) * Math.PI / 5 + Math.PI * 0.5;
        ball.vx =  Math.sin(a) * defaultSpeed;
        ball.vy =  Math.cos(a) * defaultSpeed;
        
        resetKey();
    }

    if (pause) {
        resetKey();
        draw();
        return;
    }

    keyState['Enter'] = 0;

    pad.x += dx * vx;

    if (pad.x <= padW / 2) pad.x = padW / 2;
    if (pad.x >= W - padW / 2) pad.x = W - padW / 2;
    if (pad.y >= H - 1) pad.y = H - 1;

    if (phase === 0) {
        ball.x = pad.x;
        ball.y = pad.y - 4;

        frame++;
        if (frame > 15) {
            frame = 0;
            startAngle = (startAngle + 1) % 6;
        }
    } else if (phase === 1) {

        let px = ball.x;
        let py = ball.y;

        ball.x += ball.vx;
        ball.y += ball.vy;

        if (hitPad(px, py)) {
            ball.y = pad.y - 0.5;
            // let v = normalize(ball.vx, ball.vy);
            ball.vy *= -1;
            if (dx > 0 || dx < 0) {
                ball.vx += dx > 0 ? 0.5 : -0.5;
            }
            // let l = length(ball.vx, ball.vy);
            // if (l > maxSpeed) {
            //     ball.vy = ball.vy / l * maxSpeed;
            //     ball.vx = ball.vx / l * maxSpeed;
            // }
        }

        if (hitBlock(px, py)) {
            const s = 1.05;
            ball.vy = ball.vy * s;
            ball.vx = ball.vx * s;
        }

        limitSpeed();

        if (checkBlock()) {
            phase = 2;
        }

        if (ball.y >= H) {
            phase = 0;
            life--;
            if (life <= 0) {
                phase = 3;
            }
        }

        if (ball.x < 0 || ball.x >= W) {
            ball.vx *= -1;
        }
        if (ball.y < T || ball.y >= H) {
            if (ball.y < T) {
                const t = (T - py) / ball.vy;
                const x = px + ball.vx * t;
                ball.x = x;
                ball.y = T;
            }
            ball.vy *= -1;
        }
    } else if (phase === 2) {

    } else if (phase === 3) {

    }


    draw();

}, 1000 / 30);
