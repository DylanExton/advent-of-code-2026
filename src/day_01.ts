import * as fs from 'node:fs';

const input = fs.readFileSync('../inputs/day_01_input.txt', 'utf8');
console.log("+-+-+-+ Advent of Code : Day 1 +-+-+-+");
console.log("");

let lines = input.split('\n');

let ids: Record<string, number> = {};

lines.forEach(line => {
    if (ids.hasOwnProperty(line)) {
        // @ts-ignore
        ids[line]++;
    } else {
        ids[line] = 1;
    }
});
const sortedIds = Object.entries(ids).sort((a, b) => b[1] - a[1]);

let total = sortedIds.at(0)?.at(0);
for (let i = 1; i < 3; i++) {
    // @ts-ignore
    total = total * sortedIds.at(i)?.at(0);
}
console.log("Part 1: " + total);

total = sortedIds.at(-1)?.at(0);
for (let i = sortedIds.length -2; i > sortedIds.length - 4; i--) {
    // @ts-ignore
    total = total * sortedIds.at(i)?.at(0);
}

console.log("Part 2: " + total);