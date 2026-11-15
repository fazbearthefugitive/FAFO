import { useState } from 'react';

function App() {
  const [cells, setCells] = useState(Array(8).fill(0));
  const toggleCell = (index) => {
    const newCells = cells.map((value, i) => {
      if (i === index) {
        return 1 - value;
      }
      return value;
    });
    setCells(newCells);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-sm">
        <h1 className="text-xl font-bold mb-4 text-gray-800 text-center">K-map</h1>

        <div className="grid grid-cols-4 gap-2">
          {cells.map((value, i) => (
            <button 
              key = {i}
              onClick = {() => toggleCell(i)}
              className={`w-16 h-16 border rounded text-xl font-bold ${value === 1 ? 'bg-blue-500 text-white' : 'bg-white'}`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;