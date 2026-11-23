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
