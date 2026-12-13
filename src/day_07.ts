import * as fs from 'node:fs';

const input = fs.readFileSync('../inputs/day_07_input.txt', 'utf8');

type Point = { x: number; y: number };
type Rule =
    | { kind: "absolute"; point: Point }
    | { kind: "offset"; from: string; dx: number; dy: number }
    | { kind: "midpoint"; a: string; b: string }
    | {
    kind: "otherSideOfMidpoint";
    midpoint: string;
    known: string;
};

const points = new Map<string, Point>();
const rules = new Map<string, Rule[]>();

function addRule(id: string, rule: Rule) {
    const existing = rules.get(id) ?? [];
    existing.push(rule);
    rules.set(id, existing);
}

function addMidpoint(id: string, a: string, b: string) {
    // id is between a and b
    addRule(id, {
        kind: "midpoint",
        a,
        b,
    });

    // a = 2 * id - b
    addRule(a, {
        kind: "otherSideOfMidpoint",
        midpoint: id,
        known: b,
    });

    // b = 2 * id - a
    addRule(b, {
        kind: "otherSideOfMidpoint",
        midpoint: id,
        known: a,
    });
}

function addOffset(
    id: string,
    from: string,
    dx: number,
    dy: number
) {
    addRule(id, {
        kind: "offset",
        from,
        dx,
        dy,
    });

    // Reverse: from = id - offset
    addRule(from, {
        kind: "offset",
        from: id,
        dx: -dx,
        dy: -dy,
    });
}

console.log("+-+-+-+ Advent of Code : Day 7 +-+-+-+");
console.log("=============== Part 1 ===============");

partOne();

console.log("");
console.log("=============== Part 2 ===============");

partTwo();

// ==================================================



function partOne() {
    parseInput();
    const loc = recursiveResolve("SHOVEL");
    console.log(loc);
}

function partTwo() {
    const locations = solveLocations(rules, "X");
    console.log(locations);
}

function parseInput() {
    for (const line of input.split("\n")) {
        const id = line.split(" ")[0]!;

        if (line.includes("between")) {
            // MFT is between HMS and RVMC
            const tokens = line.split(" ");
            let indOfAnd = tokens.indexOf("and");
            const a = tokens[indOfAnd-1]!;
            const b = tokens[indOfAnd+1]!;
            addMidpoint(id,a,b);

        } else if (line.includes("at")) {
            // CNPT is at 13978,13906
            const [x,y] = line.split(" ")[3]!.split(",");
            let point: Point = {x: parseInt(x!),y: parseInt(y!)};
            let rule: Rule = {kind: "absolute", point};
            points.set(id, point)
            const existing = rules.get(id) ?? [];
            existing.push(rule);
            rules.set(id, existing);

        } else if (line.includes("from")) {
            // GNFRP is +139,-7 from GG
            const tokens = line.split(" ");
            let indOfFrom = tokens.indexOf("from");
            const point = tokens[indOfFrom + 1]!;
            const [x , y] = tokens[indOfFrom -1]!.split(",");
            addOffset(id,point,parseInt(x!),parseInt(y!));

        } else {
            throw new Error("Instruction is invalid");
        }
    }
}

function recursiveResolve(id: string, visiting: Set<string> = new Set<string>()): Point | undefined {
    const cached = points.get(id);
    if (cached) return cached;

    if (visiting.has(id)) return undefined;

    const possibleRules = rules.get(id) ?? [];

    const nextVisiting = new Set(visiting);
    nextVisiting.add(id);

    for (const r of possibleRules) {
        let res: Point | undefined;

        switch (r.kind) {
            case "absolute": {
                res = r.point;
                break;
            }

            case "offset": {
                const base = recursiveResolve(r.from, nextVisiting);

                if (base !== undefined) {
                    res = {x: base.x + r.dx, y: base.y + r.dy};
                }
                break;
            }

            case "midpoint": {
                const first = recursiveResolve(r.a, nextVisiting);
                const second = recursiveResolve(r.b, nextVisiting);

                if (first !== undefined && second !== undefined) {
                    res = {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2};
                }
                break;
            }
        }
        if (res !== undefined) {
            points.set(id, res);
            return res;
        }
    }
    return  undefined;
}

function solveLocations(
    rules: Map<string, Rule[]>,
    targetId: string
): Point {
    const ids = new Set<string>();

    function addId(id: string) {
        ids.add(id);
    }

    // Collect every ID mentioned anywhere.
    for (const [id, possibleRules] of rules) {
        addId(id);

        for (const rule of possibleRules) {
            switch (rule.kind) {
                case "offset":
                    addId(rule.from);
                    break;

                case "midpoint":
                    addId(rule.a);
                    addId(rule.b);
                    break;

                case "otherSideOfMidpoint":
                    addId(rule.midpoint);
                    addId(rule.known);
                    break;
            }
        }
    }

    if (!ids.has(targetId)) {
        throw new Error(`Unknown target: ${targetId}`);
    }

    const idList = [...ids];
    const index = new Map(
        idList.map((id, position) => [id, position])
    );

    function solveAxis(axis: "x" | "y"): number {
        const variableCount = idList.length;
        const equations: number[][] = [];

        function addEquation(
            terms: Array<[string, number]>,
            value: number
        ) {
            const row = Array(variableCount + 1).fill(0);

            for (const [id, coefficient] of terms) {
                row[index.get(id)!] += coefficient;
            }

            row[variableCount] = value;
            equations.push(row);
        }

        // Convert every rule into a linear equation.
        for (const [id, possibleRules] of rules) {
            for (const rule of possibleRules) {
                switch (rule.kind) {
                    case "absolute":
                        addEquation(
                            [[id, 1]],
                            rule.point[axis]
                        );
                        break;

                    case "offset":
                        // id = from + offset
                        addEquation(
                            [
                                [id, 1],
                                [rule.from, -1],
                            ],
                            axis === "x" ? rule.dx : rule.dy
                        );
                        break;

                    case "midpoint":
                        // 2 * id = a + b
                        addEquation(
                            [
                                [id, 2],
                                [rule.a, -1],
                                [rule.b, -1],
                            ],
                            0
                        );
                        break;

                    case "otherSideOfMidpoint":
                        // id = 2 * midpoint - known
                        addEquation(
                            [
                                [id, 1],
                                [rule.midpoint, -2],
                                [rule.known, 1],
                            ],
                            0
                        );
                        break;
                }
            }
        }

        const epsilon = 1e-9;
        let rank = 0;
        const pivotRowForColumn = new Map<number, number>();

        // Gauss-Jordan elimination.
        for (
            let column = 0;
            column < variableCount && rank < equations.length;
            column++
        ) {
            let bestRow = rank;

            for (
                let row = rank + 1;
                row < equations.length;
                row++
            ) {
                if (
                    Math.abs(equations[row][column]) >
                    Math.abs(equations[bestRow][column])
                ) {
                    bestRow = row;
                }
            }

            if (Math.abs(equations[bestRow][column]) < epsilon) {
                continue;
            }

            [equations[rank], equations[bestRow]] =
                [equations[bestRow], equations[rank]];

            const pivot = equations[rank][column];

            for (let i = 0; i <= variableCount; i++) {
                equations[rank][i] /= pivot;
            }

            for (let row = 0; row < equations.length; row++) {
                if (row === rank) continue;

                const factor = equations[row][column];

                if (Math.abs(factor) < epsilon) {
                    continue;
                }

                for (let i = 0; i <= variableCount; i++) {
                    equations[row][i] -=
                        factor * equations[rank][i];
                }
            }

            pivotRowForColumn.set(column, rank);
            rank++;
        }

        // Check for contradictory equations.
        for (const row of equations) {
            const hasVariable = row
                .slice(0, variableCount)
                .some(value => Math.abs(value) > epsilon);

            const hasNonZeroResult =
                Math.abs(row[variableCount]) > epsilon;

            if (!hasVariable && hasNonZeroResult) {
                throw new Error(
                    `Inconsistent ${axis}-coordinate equations`
                );
            }
        }

        const targetColumn = index.get(targetId)!;
        const targetRow = pivotRowForColumn.get(targetColumn);

        if (targetRow === undefined) {
            throw new Error(
                `${targetId} is underdetermined on the ${axis}-axis`
            );
        }

        // Ensure the target does not depend on a free variable.
        for (let column = 0; column < variableCount; column++) {
            if (pivotRowForColumn.has(column)) {
                continue;
            }

            if (
                Math.abs(equations[targetRow][column]) >
                epsilon
            ) {
                throw new Error(
                    `${targetId} is underdetermined on the ${axis}-axis`
                );
            }
        }

        return equations[targetRow][variableCount];
    }

    return {
        x: solveAxis("x"),
        y: solveAxis("y"),
    };
}