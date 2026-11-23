export function indexToProduct(index, n) {
    const letters = "ABCD".slice(0, n);
    let bits = index.toString(2).padStart(n, "0");
    let result = "";
    for (let i = 0; i < bits.length; i++) {
        if (bits[i] === "1") {
            result += letters[i];
        } else {
            result += letters[i] + "'"
        }
    }

    return result;
}

export function buildSoP(cells, n) {
    let resultSoP = [];
    for (let i = 0; i < cells.length; i++) {
        if (cells[i] === 1) {
            resultSoP.push(indexToProduct(i, n));
        }
    }
    return resultSoP;
}

export function grayOrder(bits) {
    const result = [];
    for (let i = 0; i < 2 ** bits; i++) {
        result.push(i ^ (i >> 1));
    }
    return result;
}

export function indexToSum(index, n) {
    const letters = "ABCD".slice(0, n);
    const bits = index.toString(2).padStart(n, "0");
    const terms = [];
    for (let i = 0; i < bits.length; i++) {
        if (bits[i] === "1") {
            terms.push(letters[i] + "'");
        } else {
            terms.push(letters[i]);
        }
    }
    return "(" + terms.join(" + ") + ")";
}

export function buildPoS(cells, n) {
    let resultPoS = [];
    for (let i = 0; i < cells.length; i++) {
        if (cells[i] === 0) {
            resultPoS.push(indexToSum(i, n));
        }
    }
    return resultPoS;
}

// ---------- minimization ----------
// A group is a pattern: bits of `mask` are fixed to the bits of `value`, the other variables are free.
// The cell i belongs to the group if (i & mask) === value.

function getCovered(mask, value, size) {
    const covered = [];
    for (let i = 0; i < size; i++) {
        if ((i & mask) === value) {
            covered.push(i);
        }
    }
    return covered;
}

function countBits(x) {
    let count = 0;
    while (x > 0) {
        count += x & 1;
        x >>= 1;
    }
    return count;
}

// all the groups which can not be made bigger; target = 1 for SoP, 0 for PoS
function findPrimeImplicants(cells, n, target) {
    const size = 2 ** n;
    // a group is good if it has only the target cells and the "don't care" cells (X)
    const isImplicant = (mask, value) =>
        getCovered(mask, value, size).every((i) => cells[i] === target || cells[i] === "X");

    const primes = [];
    for (let mask = 0; mask < size; mask++) {
        // go through all the submasks of the mask: these are the possible values of the fixed bits
        let value = mask;
        while (true) {
            if (isImplicant(mask, value)) {
                let isPrime = true;
                for (let b = 0; b < n; b++) {
                    const bit = 1 << b;
                    if (mask & bit) {
                        const biggerMask = mask & ~bit;
                        if (isImplicant(biggerMask, value & biggerMask)) {
                            isPrime = false;
                            break;
                        }
                    }
                }
                if (isPrime) {
                    const covers = getCovered(mask, value, size);
                    // the group made only of X is useless, there is nothing to cover in it
                    if (covers.some((i) => cells[i] === target)) {
                        primes.push({ mask, value, covers });
                    }
                }
            }
            if (value === 0) break;
            value = (value - 1) & mask;
        }
    }
    return primes;
}

// the smallest set of the groups which covers every cell equal to target
export function minimizeGroups(cells, n, target) {
    const primes = findPrimeImplicants(cells, n, target);
    const need = [];
    for (let i = 0; i < cells.length; i++) {
        if (cells[i] === target) need.push(i);
    }

    // essential groups: the only group which covers some cell
    const chosen = [];
    for (const cell of need) {
        const candidates = primes.filter((pr) => pr.covers.includes(cell));
        if (candidates.length === 1 && !chosen.includes(candidates[0])) {
            chosen.push(candidates[0]);
        }
    }

    const remaining = need.filter((cell) => !chosen.some((g) => g.covers.includes(cell)));
    if (remaining.length > 0) {
        const rest = primes.filter(
            (pr) => !chosen.includes(pr) && pr.covers.some((cell) => remaining.includes(cell))
        );
        let best = null;
        let bestScore = null;
        for (let s = 1; s < 2 ** rest.length; s++) {
            const pick = rest.filter((_, k) => (s >> k) & 1);
            const coversAll = remaining.every((cell) => pick.some((g) => g.covers.includes(cell)));
            if (!coversAll) continue;
            const literals = pick.reduce((sum, g) => sum + countBits(g.mask), 0);
            if (best === null || pick.length < bestScore[0] || (pick.length === bestScore[0] && literals < bestScore[1])) {
                best = pick;
                bestScore = [pick.length, literals];
            }
        }
        chosen.push(...best);
    }
    return chosen;
}

export function groupToProduct(group, n) {
    if (group.mask === 0) return "1";
    const letters = "ABCD".slice(0, n);
    let result = "";
    for (let j = 0; j < n; j++) {
        const bit = 1 << (n - 1 - j);
        if (group.mask & bit) {
            result += (group.value & bit) ? letters[j] : letters[j] + "'";
        }
    }
    return result;
}

export function groupToSum(group, n) {
    if (group.mask === 0) return "0";
    const letters = "ABCD".slice(0, n);
    const terms = [];
    for (let j = 0; j < n; j++) {
        const bit = 1 << (n - 1 - j);
        if (group.mask & bit) {
            terms.push((group.value & bit) ? letters[j] + "'" : letters[j]);
        }
    }
    if (terms.length === 1) return terms[0];
    return "(" + terms.join(" + ") + ")";
}

export function minimizeSoP(cells, n) {
    return minimizeGroups(cells, n, 1).map((g) => groupToProduct(g, n));
}

export function minimizePoS(cells, n) {
    return minimizeGroups(cells, n, 0).map((g) => groupToSum(g, n));
}
