import * as fs from 'node:fs';

const input = fs.readFileSync('../inputs/day_04_input.txt', 'utf8');
console.log("+-+-+-+ Advent of Code : Day 4 +-+-+-+");
console.log("");
console.log("=== Part 1 ===");
console.log("");

let splitBarcodes = input.split("\n");
let barcodes = splitBarcodes.join("");
const distinctLetters = (barcode: string) => new Set(barcode.replace(/\?/g, '')).size;
const singleColor = (barcode: string) => distinctLetters(barcode) <= 1;

reprintBarcodes()

function reprintBarcodes() {
    let instructions = 0;
    // Start the count with all the barcodes that need only one instruction
    instructions += splitBarcodes.filter(singleColor).length;
    // Filter it all barcodes that only required one instruction or no instructions to complete
    const partiallyDamaged = splitBarcodes.filter(barcode => !singleColor(barcode));
    // For the ones that need 2+ instructions, attempt to create a pattern for them
    for (let p of partiallyDamaged) {
        instructions += getInstructionsForBarcode(p);
    }

    console.log(instructions);
    console.log("");
    console.log("=== Part 2 ===");
    console.log("");
}

console.log(getInstructionsForBarcode(barcodes));

function getInstructionsForBarcode(barcode: string): number {
    // Split the barcode
    for (let i = 1; i < barcode.length; i++) {
        const slots: (string | undefined)[] = new Array(i);
        let fits = true;
        for (let l = 0; l < barcode.length && fits; l++) {
            const char = barcode[l];
            if (char === '?') continue;
            const nextInPat = l % i;
            if (slots[nextInPat] === undefined) slots[nextInPat] = char;
            else if (slots[nextInPat] != char) fits = false;
        }
        if (fits) return i;
    }
    return barcode.length;
}