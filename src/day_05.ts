import * as fs from 'node:fs';

const input = fs.readFileSync('../inputs/day_05_input.txt', 'utf8');
console.log("+-+-+-+ Advent of Code : Day 5 +-+-+-+");
console.log("");
console.log("==== Part 1 ====");

let instructions = trimInstructions(input)

// All numbers that can be gotten from the button presses stored here as a set to remove duplicates
let totalNumbers: Set<number> = new Set();

let instructionSets: string[][] = [];
let maxIns = 3;

buildInstructionSets([]);

for (let insSet of instructionSets) {
    let res = 0;
    for (let i of insSet) {
        res = applyInstruction(res, i)
    }
    totalNumbers.add(res);
}

let totalSum = 0;
for (let num of totalNumbers) {
    totalSum += num;
}
console.log("Total Sum: " + totalSum);

console.log("==== Part 2 ====");
const reachable = new Set<number>([0]);
const queue: number[] = [0];

while (queue.length > 0) {
    const cur = queue.pop() as number;
    for (const ins of instructions) {
        const next = applyInstruction(cur, ins);
        if (!reachable.has(next)) {
            reachable.add(next);
            queue.push(next);
        }
    }
}

let sum = 0;
for (const n of reachable) sum += n;
console.log("Total Sum: " + sum);

// Create a function for all of the operators that can be had on the microwave
function appendNumber(current:number, append:string): number{
    let currAsString: string = current.toString();
    return parseInt(currAsString + append);
}

function backspace(current:number): number {
    let currAsString: string = current.toString();
    if (currAsString.length === 1) {
        return 0;
    } else {
        return parseInt(currAsString.substr(0, currAsString.length - 1));
    }
}

function multiply(current:number, multiplyBy:number): number {
    return current * multiplyBy;
}

function divide(current:number, divideBy:number): number {
    return Math.floor(current / divideBy);
}

function octal(current:number): number {
    return parseInt(current.toString(8));
}

function replace(current:number, toReplace:number, replacement:number): number {
    let currAsString: string[] = current.toString().split("");
    for (let i = 0; i < currAsString.length; i++) {
        if (currAsString[i] === toReplace.toString()) {
            currAsString[i] = replacement.toString()
        }
    }
    return parseInt(currAsString.join(""));
}


// Helper Functions

function trimInstructions(ins:string): string[] {
    let splitIns = ins.split(" ");
    let returnInstruction: string[] = [];
    for (let ins of splitIns) {
        returnInstruction.push(ins.substring(1,ins.length - 1));
    }
    return returnInstruction;
}

function buildInstructionSets(instruction: string[]): void {
    instructionSets.push(instruction);

    if (instruction.length === maxIns) {
        return;
    }

    for (const ins of instructions) {
        buildInstructionSets([...instruction, ins])
    }
}

function applyInstruction(res: number, i: string): number {
    let next = res;
    if (i === "bksp") {
        next = backspace(res);
    } else if (i === "oct") {
        next = octal(res);
    } else if (i[0] === "*") {
        next = multiply(res, parseInt(i.slice(1)));
    } else if (i[0] === "/") {
        next = divide(res, parseInt(i.slice(1)));
    } else if (i.includes("->")) {
        const [from, to] = i.split("->");
        next = replace(res, parseInt(from as string), parseInt(to as string));
    } else {
        next = appendNumber(res, i);
    }
    // button does nothing
    return next.toString().length > 4 ? res : next;
}