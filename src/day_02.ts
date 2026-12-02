import * as fs from 'node:fs';

function countSteps(instructions:string[]) {

    const actionOrder = ["r","o","y","g","b","v"];

    // @ts-ignore
    let totalSteps = actionOrder.indexOf(instructions[0]) === 0 ? 6 : actionOrder.indexOf(instructions[0]);

    for (let cur = 0; cur < instructions.length - 1; cur++) {
        let next = cur + 1
        // @ts-ignore
        let curIndex = actionOrder.indexOf(instructions[cur]);
        // @ts-ignore
        let nextIndex = actionOrder.indexOf(instructions[next]);

        let stepsNeeded: number;
        if (curIndex < nextIndex) {
            stepsNeeded = nextIndex - curIndex
        } else {
            stepsNeeded = actionOrder.length - (Math.abs(nextIndex - curIndex));
        }
        totalSteps += stepsNeeded;
    }
    console.log("Total Steps: " + totalSteps);
}

function longestInstructions(instructions:string[]) : string[]{
    console.log("Creating the longest instructions for the Robot...");
    const ORDER = ["r","v","b","g","y","o"] as const;
    type Color = typeof ORDER[number];

    const rank = Object.fromEntries(ORDER.map((c, i) => [c, i])) as Record<Color, number>;

    return ([...instructions] as Color[]).sort((a, b) => rank[a] - rank[b]);
}

const input = fs.readFileSync('../inputs/day_02_input.txt', 'utf8');
console.log("+-+-+-+ Advent of Code : Day 2 +-+-+-+");
console.log("");

const instructions = input.split('');

countSteps(instructions);
const newInstructions = longestInstructions(instructions);
countSteps(newInstructions);

