import { Fragment, useState } from 'react';
import {
  buildSoP,
  buildPoS,
  minimizeGroups,
  groupToProduct,
  groupToSum,
  grayOrder,
} from './utils/SoPLogic.js';

// The colour of the group number k. The full class names are written on purpose:
// Tailwind can not find the classes which are glued together from the pieces.
const GROUP_COLORS = [
  { cell: 'bg-blue-200 border-blue-500', text: 'text-blue-600', dot: 'bg-blue-500' },
  { cell: 'bg-red-200 border-red-500', text: 'text-red-600', dot: 'bg-red-500' },
  { cell: 'bg-green-200 border-green-600', text: 'text-green-700', dot: 'bg-green-600' },
  { cell: 'bg-amber-200 border-amber-500', text: 'text-amber-600', dot: 'bg-amber-500' },
  { cell: 'bg-purple-200 border-purple-500', text: 'text-purple-600', dot: 'bg-purple-500' },
  { cell: 'bg-pink-200 border-pink-500', text: 'text-pink-600', dot: 'bg-pink-500' },
  { cell: 'bg-teal-200 border-teal-500', text: 'text-teal-600', dot: 'bg-teal-500' },
  { cell: 'bg-orange-200 border-orange-500', text: 'text-orange-600', dot: 'bg-orange-500' },
];

// click on a cell: 0 -> 1 -> X (don't care) -> 0
const NEXT_VALUE = { 0: 1, 1: 'X', X: 0 };

// A small component: writes the terms one by one, between them goes the separator.
// inline-block keeps every term in one piece, so the line is never broken inside of the brackets.
function Terms({ items, separator = '', coloured = false }) {
  return items.map((item, k) => (
    <Fragment key={k}>
      {k > 0 && separator}
      <span className={`inline-block ${coloured ? GROUP_COLORS[k].text : ''}`}>{item}</span>
    </Fragment>
  ));
}

function App() {
  const [n, setN] = useState(3);
  const [cells, setCells] = useState(Array(2 ** n).fill(0));
  // null until Convert is pressed, then { sop, pos, sopGroups, posGroups }
  const [result, setResult] = useState(null);
  // which groups are painted on the map: 'sop' (groups of 1) or 'pos' (groups of 0)
  const [view, setView] = useState('sop');
  // false: the first variables (AB) are the columns; true: they are the rows
  const [swapped, setSwapped] = useState(false);

  // the first variables (A, B) and the rest of them (C, D) are two groups; the map shows one group
  // in the columns and the other one in the rows, the button "Swap" changes them over
  const firstBits = Math.ceil(n / 2);
  const secondBits = n - firstBits;
  const colBits = swapped ? secondBits : firstBits;
  const rowBits = n - colBits;
  const colOrder = grayOrder(colBits);
  const rowOrder = grayOrder(rowBits);
  const letters = 'ABCD'.slice(0, n);
  const firstLetters = letters.slice(0, firstBits);
  const secondLetters = letters.slice(firstBits);
  // the corner shows "rows \ columns"
  const cornerLabel = swapped
    ? `${firstLetters} \\ ${secondLetters}`
    : `${secondLetters} \\ ${firstLetters}`;

  const activeGroups = result === null ? [] : view === 'sop' ? result.sopGroups : result.posGroups;

  const toggleCell = (index) => {
    const newCells = cells.map((value, i) => {
      if (i === index) {
        return NEXT_VALUE[value];
      }
      return value;
    });
    setCells(newCells);
    // the old result belongs to the old map, so it is cleared
    setResult(null);
  };

  // all the cells get the same value (0 or 1)
  const fillCells = (value) => {
    setCells(Array(2 ** n).fill(value));
    setResult(null);
  };

  // every cell gets 0 or 1 by chance (X is never set by chance)
  const randomizeCells = () => {
    setCells(Array.from({ length: 2 ** n }, () => (Math.random() < 0.5 ? 1 : 0)));
    setResult(null);
  };

  const handleConvert = () => {
    setResult({
      sop: buildSoP(cells, n),
      pos: buildPoS(cells, n),
      sopGroups: minimizeGroups(cells, n, 1),
      posGroups: minimizeGroups(cells, n, 0),
    });
  };

  const handleChangeN = (newN) => {
    setN(newN);
    setCells(Array(2 ** newN).fill(0));
    setResult(null);
  };

  return (
    <div className="flex flex-col items-center justify-start pt-10 min-h-screen bg-gray-100 p-4">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-xl font-bold mb-4 text-gray-800 text-center">K-map</h1>

        {/* выбор числа переменных */}
        <div className="flex gap-2 mb-4 justify-center">
          {[2, 3, 4].map((v) => (
            <button
              key={v}
              onClick={() => handleChangeN(v)}
              className={`px-3 py-1 rounded border font-semibold ${n === v ? 'bg-blue-500 text-white' : 'bg-white'}`}
            >
              {v}
            </button>
          ))}
          <button
            onClick={() => setSwapped(!swapped)}
            className="ml-2 px-3 py-1 rounded border font-semibold bg-white hover:bg-gray-100 transition"
            title="Swap the rows and the columns"
          >
            ⇄ Swap
          </button>
        </div>

        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `4rem repeat(${colOrder.length}, 4rem)`,
            justifyContent: 'center',
          }}
        >
          {/* угол и подписи столбцов */}
          <div className="flex items-center justify-center text-sm text-gray-500">{cornerLabel}</div>
          {colOrder.map((c) => (
            <div key={c} className="flex items-center justify-center font-semibold text-gray-600">
              {c.toString(2).padStart(colBits, '0')}
            </div>
          ))}

          {/* строки: подпись слева + клетки */}
          {rowOrder.map((r) => (
            <Fragment key={r}>
              <div className="flex items-center justify-center font-semibold text-gray-600">
                {r.toString(2).padStart(rowBits, '0')}
              </div>
              {colOrder.map((c) => {
                // the id of the cell: the value of the first variables goes first (they are the higher bits)
                const index = swapped ? r * 2 ** secondBits + c : c * 2 ** secondBits + r;
                // numbers of the groups which contain this cell
                const memberOf = [];
                activeGroups.forEach((g, k) => {
                  if (g.covers.includes(index)) memberOf.push(k);
                });
                const style =
                  memberOf.length > 0
                    ? `border-2 ${GROUP_COLORS[memberOf[0]].cell}`
                    : cells[index] === 1
                      ? 'border bg-blue-500 text-white'
                      : cells[index] === 'X'
                        ? 'border bg-gray-200 text-gray-500'
                        : 'border bg-white';
                return (
                  <button
                    key={index}
                    onClick={() => toggleCell(index)}
                    className={`relative w-16 h-16 rounded text-xl font-bold ${style}`}
                  >
                    {/* the number (id) of the cell */}
                    <span className="absolute top-0.5 left-1 text-[10px] font-normal opacity-60">{index}</span>
                    {cells[index]}
                    {/* one dot for every group of the cell, so the overlapping groups are visible */}
                    {memberOf.length > 0 && (
                      <span className="absolute bottom-1 left-0 right-0 flex justify-center gap-1">
                        {memberOf.map((k) => (
                          <span key={k} className={`w-2 h-2 rounded-full ${GROUP_COLORS[k].dot}`} />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>

        <p className="mt-3 text-xs text-gray-500 text-center">
          Click on a cell: 0 → 1 → X (don't care)
        </p>

        <div className="flex gap-2 mt-3 justify-center">
          <button
            onClick={() => fillCells(1)}
            className="px-3 py-1 rounded border font-semibold bg-white hover:bg-gray-100 transition"
          >
            All 1
          </button>
          <button
            onClick={() => fillCells(0)}
            className="px-3 py-1 rounded border font-semibold bg-white hover:bg-gray-100 transition"
          >
            All 0
          </button>
          <button
            onClick={randomizeCells}
            className="px-3 py-1 rounded border font-semibold bg-white hover:bg-gray-100 transition"
          >
            Random
          </button>
        </div>

        <button
          onClick={handleConvert}
          className="w-full mt-4 bg-blue-500 text-white py-2 rounded font-semibold hover:bg-blue-600 transition"
        >
          Convert
        </button>

        {result !== null && (
          <>
            {/* what to paint on the map */}
            <div className="flex items-center gap-2 mt-4 justify-center text-sm text-gray-600">
              <span>Groups on the map:</span>
              {['sop', 'pos'].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-3 py-1 rounded border font-semibold ${view === v ? 'bg-blue-500 text-white' : 'bg-white'}`}
                >
                  {v === 'sop' ? 'SoP' : 'PoS'}
                </button>
              ))}
            </div>

            {cells.includes('X') && (
              <p className="mt-3 text-xs text-gray-500 text-center">
                X = don't care. The canonical forms use only the 1s (SoP) and the 0s (PoS), the minimal forms may use the X cells.
              </p>
            )}

            <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-center text-green-700 font-medium">
              <div className="text-xs text-green-600 mb-1">SoP</div>
              {result.sop.length === 0 ? '0' : <Terms items={result.sop} separator=" + " />}
              <div className="text-xs text-green-600 mt-2 pt-2 border-t border-green-200">Minimal SoP</div>
              {result.sopGroups.length === 0 ? (
                '0'
              ) : (
                <Terms items={result.sopGroups.map((g) => groupToProduct(g, n))} separator=" + " coloured />
              )}
            </div>

            <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded text-center text-purple-700 font-medium">
              <div className="text-xs text-purple-600 mb-1">PoS</div>
              {result.pos.length === 0 ? '1' : <Terms items={result.pos} />}
              <div className="text-xs text-purple-600 mt-2 pt-2 border-t border-purple-200">Minimal PoS</div>
              {result.posGroups.length === 0 ? (
                '1'
              ) : (
                <Terms items={result.posGroups.map((g) => groupToSum(g, n))} coloured />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
