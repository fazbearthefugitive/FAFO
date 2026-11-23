import { Fragment, useState } from 'react';
import { buildSoP, buildPoS, minimizeSoP, minimizePoS, grayOrder } from './utils/SoPLogic.js';

function App() {
  const [n, setN] = useState(3);
  const [cells, setCells] = useState(Array(2 ** n).fill(0));
  const [sop, setSop] = useState(null);
  const [pos, setPos] = useState(null);
  const [sopMin, setSopMin] = useState(null);
  const [posMin, setPosMin] = useState(null);

  const colBits = Math.ceil(n / 2);
  const rowBits = n - colBits;
  const colOrder = grayOrder(colBits);
  const rowOrder = grayOrder(rowBits);
  const letters = 'ABCD'.slice(0, n);
  const cornerLabel = `${letters.slice(colBits)} \\ ${letters.slice(0, colBits)}`;

  const toggleCell = (index) => {
    const newCells = cells.map((value, i) => {
      if (i === index) {
        return 1 - value;
      }
      return value;
    });
    setCells(newCells);
  };

  const handleConvert = () => {
    setSop(buildSoP(cells, n));
    setPos(buildPoS(cells, n));
    setSopMin(minimizeSoP(cells, n));
    setPosMin(minimizePoS(cells, n));
  };

  const handleChangeN = (newN) => {
    setN(newN);
    setCells(Array(2 ** newN).fill(0));
    setSop(null);
    setPos(null);
    setSopMin(null);
    setPosMin(null);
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
                const index = c * 2 ** rowBits + r;
                return (
                  <button
                    key={index}
                    onClick={() => toggleCell(index)}
                    className={`w-16 h-16 border rounded text-xl font-bold ${cells[index] === 1 ? 'bg-blue-500 text-white' : 'bg-white'}`}
                  >
                    {cells[index]}
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>

        <button
          onClick={handleConvert}
          className="w-full mt-4 bg-blue-500 text-white py-2 rounded font-semibold hover:bg-blue-600 transition"
        >
          Convert
        </button>

        {sop !== null && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-center text-green-700 font-medium">
            <div className="text-xs text-green-600 mb-1">SoP</div>
            {sop.length === 0 ? '0' : sop.join(' + ')}
            <div className="text-xs text-green-600 mt-2 pt-2 border-t border-green-200">Minimal SoP</div>
            {sopMin.length === 0 ? '0' : sopMin.join(' + ')}
          </div>
        )}

        {pos !== null && (
          <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded text-center text-purple-700 font-medium">
            <div className="text-xs text-purple-600 mb-1">PoS</div>
            {pos.length === 0 ? '1' : pos.join('')}
            <div className="text-xs text-purple-600 mt-2 pt-2 border-t border-purple-200">Minimal PoS</div>
            {posMin.length === 0 ? '1' : posMin.join('')}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;