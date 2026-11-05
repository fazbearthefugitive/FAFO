import { useState } from 'react';
import { square } from './utils/SoPLogic.js';

function App() {
  // state for input and result
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState(null);

  // handler for button ПЕНИС
  const handleCalculate = () => {
    // turn thee text to the number
    const num = Number(inputValue);
    const calculatedResult = square(num);
    setResult(calculatedResult);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-sm">
        <h1 className="text-xl font-bold mb-4 text-gray-800 text-center">Test of Square func</h1>
        
        {/* input */}
        <input 
          type="number" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Введи число..."
          className="w-full px-3 py-2 border rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* button to call a func */}
        <button 
          onClick={handleCalculate}
          className="w-full bg-blue-500 text-white py-2 rounded font-semibold hover:bg-blue-600 transition"
        >
          calculate square
        </button>

        {/* Output */}
        {result !== null && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-center">
            <span className="text-green-700 font-medium">Result: {result}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;