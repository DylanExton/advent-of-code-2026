import * as fs from 'node:fs';
import {start} from "node:repl";

console.log("+-+-+-+ Advent of Code : Day 6 +-+-+-+");
console.log("=============== Part 1 ===============");

const input = fs.readFileSync('../inputs/day_06_input.txt', 'utf8');

type Point = {
    node: number;
    links: Set<Point>;
    x: number;
    y: number;
}

const ANCHORS: Record<number, Coord> = {
    1: { x: 47, y: 30 },
    2: { x: 29, y: 59 },
    3: { x: 56, y: 35 },
};

const points= new Map<number, Point>();

function mapPoint(line: string) {
    let [from,toNodes] = line.split("-");
    const sourceNode = getOrCreateLink(Number(from));
    // @ts-ignore
    for (let to of toNodes.split(",")){
        const toNode = getOrCreateLink(Number(to));
        sourceNode.links.add(toNode);
        toNode.links.add(sourceNode);
    }
}

function getOrCreateLink(node: number): Point {
    let point = points.get(node);
    if (!point) {
        point = {node, links: new Set<Point>(), x: 0, y: 0};
        points.set(node, point);
    }
    return point;
}

function distancesFrom(starts: Point[]): Map<Point, number> {
    const distance = new Map<Point, number>();
    for (const start of starts) distance.set(start, 0);

    const queue = [...starts];

    for (const current of queue) {
        for (const neighbour of current.links) {
            if (!distance.has(neighbour)) {
                distance.set(neighbour, distance.get(current)! + 1);
                queue.push(neighbour);
            }
        }
    }

    return distance;
}

function findCentre() {
    const distances = distancesFrom(corners);
    const maxDistance = Math.max(...distances.values());
    const centres = [...distances]
        .filter(([, d]) => d === maxDistance)
        .map(([p]) => p.node);

    console.log("Centre Node:".padEnd(10," "), centres[0], "\nDistance:".padEnd(13," "), maxDistance);
}

input.split("\n").forEach(mapPoint);
const corners = [...points.values()].filter(p => p.links.size === 2);
findCentre();

console.log("");
console.log("=============== Part 2 ===============");

type Coord = { x: number; y: number };
type Orientation = { swap: boolean; flipX: boolean; flipY: boolean };

// Two adjacent corners (2 links each, one side length apart)
function findAdjacentCorners(): [Point, Point]{
    const [startCorner, ...others] = corners;
    const distances = distancesFrom([startCorner!]);
    others.sort((a, b) => distances.get(a)! - distances.get(b)!);
    return [startCorner!, others[0]!];
}

// Set temporary x and y on every point
// x = (a - b + L) / 2, y = (a + b - L) / 2
function assignTempCoords(cornerA: Point, cornerB: Point): void {
    let distA = distancesFrom([cornerA]);
    let distB = distancesFrom([cornerB]);
    let sideLen = distA.get(cornerB);

    for (let p of points.values()){
        let x = (distA.get(p)! - distB.get(p)! + sideLen!) / 2;
        let y = (distA.get(p)! + distB.get(p)! - sideLen!) / 2;
        console.log(`Point ${p.node} has temp coords of ${x} , ${y}`)
        p.x = x;
        p.y = y;
    }
}

// // Swap first, then flip. Returns a new Coord without mutating
function transform(c: Coord, o: Orientation): Coord {
    let x = o.swap ? c.y : c.x;
    let y = o.swap ? c.x : c.y;

    if (o.flipX) x = -x;
    if (o.flipY) y = -y;

    return { x, y };
}

// // Try all 8, matching the offsets from light 1 to lights 2 and 3
function findOrientation(): Orientation {
    const [pt1, pt2, pt3] = [1, 2, 3].map(id => points.get(id)!) as [Point, Point, Point];

    const curOffset21 = {x: pt2.x - pt1.x, y: pt2.y - pt1.y};
    const curOffset31 = {x: pt3.x - pt1.x, y: pt3.y - pt1.y};

    const targetOffset21 = {x: -18, y: 29}
    const targetOffset31 = {x: 9, y: 5};

    for (let swap of [false, true]){
        for (let flipX of [false, true]) {
            for (let flipY of [false, true]) {
                let o: Orientation = {swap, flipX, flipY};

                 const transformed21 = transform(curOffset21, o);
                 const transformed31 = transform(curOffset31, o);

                 if (transformed21.x === targetOffset21.x && transformed21.y === targetOffset21.y
                 && transformed31.x == targetOffset31.x && transformed31.y == targetOffset31.y) {
                     console.log(`Found orientation ${o.swap}, ${o.flipX}, ${o.flipY}`);
                     return o
                 }
            }
        }
    }

    throw new Error("No orientation found.");
}

// // Apply the orientation to every point
function orient(o: Orientation): void {
    for (const point of points.values()) {
        const { x, y } = transform(point, o);
        point.x = x;
        point.y = y;
    }
}
// // Move every point so light 1 lands on (47, 30)
function shiftToAnchor(): void {
    const point1 = points.get(1);
    const dX = 47 - point1!.x;
    const dY = 30 - point1!.y;
    console.log(`${dX}, ${dY}`);

    for (const point of points.values()) {
        point.x += dX;
        point.y += dY;
    }
}

// // Throw if lights 1, 2 or 3 are in the wrong place
function verifyAnchors(): void {
    for (const [id, expected] of Object.entries(ANCHORS)) {
        const { x, y } = points.get(Number(id))!;

        if (x !== expected.x || y !== expected.y) {
            throw new Error(
                `Light ${id}: expected ${expected.x},${expected.y} but got ${x},${y}`
            );
        }
    }
}

function solveGrid(): void {
    const [a, b] = findAdjacentCorners();
    assignTempCoords(a, b);
    orient(findOrientation());
    shiftToAnchor();
    verifyAnchors();
    console.log(points.get(2026));
}

solveGrid();