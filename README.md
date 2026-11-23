# K-map: SoP and PoS

An interactive Karnaugh map for **2, 3 and 4 variables**. Fill the map with 0, 1 and X, press **Convert**, and get the Boolean function in the canonical and in the minimal form, with the groups painted right on the map.

It is an optional project for the *Digital Logic* course (University of Zagreb, FER), built with React, JavaScript and Tailwind CSS.

## Features

- **2, 3 or 4 variables.** The map changes its size (2x2, 2x4, 4x4), the headers use the Gray code (00, 01, 11, 10), so the neighbour cells differ by one bit only.
- **Canonical forms.** SoP (sum of products, built from the 1s) and PoS (product of sums, built from the 0s).
- **Minimal forms.** Minimal SoP and minimal PoS, found by grouping the cells. The groups can go over the edge of the map.
- **Don't care cells.** A click on a cell goes in the circle 0 → 1 → X. The X cells can help to make a group bigger, but they never have to be covered.
- **Highlighting of the groups.** Every group has its own colour, a cell in several groups gets several dots, and the terms of the formula have the colour of their group. The buttons `SoP` / `PoS` choose which groups are painted.
- **Helpers.** The number of every cell is shown in its corner, the buttons `All 1`, `All 0` and `Random` fill the map (Random never sets X), the button `⇄ Swap` changes the rows and the columns over (`CD \ AB` ↔ `AB \ CD`).

## Run it

You need [Node.js](https://nodejs.org/) (a current LTS version is fine).

```bash
npm install
npm run dev
```

Open the address from the terminal (usually `http://localhost:5173`).

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # look at the production build
npm run lint      # ESLint
```

## How to use it

1. Choose the number of variables (2, 3 or 4).
2. Click on the cells to set 0, 1 or X (or use `All 1`, `All 0`, `Random`).
3. Press **Convert**. Under the map you get SoP, minimal SoP, PoS and minimal PoS.
4. Use the buttons `SoP` / `PoS` over the results to paint the groups of the 1s or the groups of the 0s.

Any click on the map clears the old result, so the result always belongs to the map you see.

## How it works

The whole logic is in [`src/utils/SoPLogic.js`](src/utils/SoPLogic.js), it does not depend on React:

| Function | What it does |
| --- | --- |
| `indexToProduct`, `buildSoP` | The id of a cell → its product (`5` → `AB'C`); the list of the products of all the 1s. |
| `indexToSum`, `buildPoS` | The same for the sums (maxterms) of all the 0s. |
| `grayOrder` | The order of the headers in the Gray code for any number of bits. |
| `minimizeGroups` | Finds the smallest set of groups which covers all the target cells (1 for SoP, 0 for PoS). |
| `groupToProduct`, `groupToSum` | Turns a group into a term of the minimal form. |

The map is stored as one array `cells` where **the index is the number of the cell** (`cells[5]` is the cell 5 = `101`). A group is described by a `mask` (which variables are fixed) and a `value` (their values), so the groups over the edge of the map need no special code. The simplifying goes in three steps: all the good groups, only the biggest of them (prime implicants), then the smallest cover (the essential groups first, then a search among the rest).

The step-by-step description of the algorithm is in [`Algorithm.md`](Algorithm.md).

## Project structure

```
src/
  App.jsx             the interface: the map, the buttons, the results
  utils/SoPLogic.js   the logic: SoP, PoS, Gray code, minimization
  main.jsx            the entry point
  index.css           Tailwind CSS
Algorithm.md          how the algorithm works
```

## Tech stack

React 19, Vite, Tailwind CSS 4, ESLint.
