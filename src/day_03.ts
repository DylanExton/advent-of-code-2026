import * as fs from 'node:fs';

type Point = { r: number; c: number };

const input = fs.readFileSync('../inputs/day_03_input.txt', 'utf8');
console.log("+-+-+-+ Advent of Code : Day 3 +-+-+-+");
console.log("");
console.log("=== Part 1 ===");
console.log("");

const rows: string[][] = [];
const ROW_LENGTH = 141;

const newlines = input.split('\n');

for (const line of newlines) {
    rows.push(line.split(''));
}

// @ts-ignore
const width = rows[0].length;
const height = rows.length;
const points: Point[] = [];

for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < width; c++) {
        // @ts-ignore
        if (rows[r][c] === '#') {
            points.push({ r, c });
        }
    }
}

// @ts-ignore
const has = (r: number, c: number) => r >= 0 && r < rows.length && c >= 0 && c < width && rows[r][c] === "#";

countRegularSquares()
console.log("");
console.log("=== Part 2 ===");
console.log("");
countRotatedSquares()


function countRegularSquares() {

    let count = 0;

    for (const p of points) {
        const maxS = Math.min(rows.length - 1 - p.r, width - 1 - p.c);
        for (let s = 1; s <= maxS; s++) {
            if (has(p.r, p.c + s) &&
                has(p.r + s, p.c) &&
                has(p.r + s, p.c + s)) {
                count++;
            }
        }
    }
    console.log("There are " + count + " squares");
}

function countRotatedSquares() {
    let count = 0
    const n = Math.max(height, width);

    for (const p of points) {
        for (let dr = 1; dr < n; dr++) {          // sign rule: dr > 0
            for (let dc = 0; dc < n; dc++) {      // sign rule: dc >= 0
                // A = P + v
                if (!has(p.r + dr, p.c + dc)) continue;
                // B = P + w, where w = (dc, -dr)
                if (!has(p.r + dc, p.c - dr)) continue;
                // C = P + v + w
                if (!has(p.r + dr + dc, p.c + dc - dr)) continue;
                count++;
            }
        }
    }

    console.log("There are " + count + " rotated squares");
}