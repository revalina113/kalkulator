"use client";
import { useState } from "react";

export default function Page() {
  const [display, setDisplay] = useState("0");
  const [memory, setMemory] = useState(0);

  const handleButton = (value) => {
    if (value === "C") {
      setDisplay("0");
    } else if (value === "CE") {
      setDisplay(display.slice(0, -1) || "0");
    } else if (value === "=") {
      try {
        // ✅ Perbaikan simbol minus (− → -)
        // build expression but keep trig names (sin/cos/tan) so we can provide
        // degree-aware helpers when evaluating
        const expr = display
          .replace(/÷/g, "/")
          .replace(/×/g, "*")
          .replace(/−/g, "-") // FIX: ubah minus unicode jadi minus biasa
          .replace(/π/g, "Math.PI")
          .replace(/e/g, "Math.E")
          .replace(/√/g, "Math.sqrt")
          .replace(/x²/g, "**2")
          // convert percent literals like 15% into (15/100)
          .replace(/(\d+(?:\.\d+)?)%/g, "($1/100)")
          .replace(/1\/x/g, "1/");

        // Evaluate inside a small wrapper that defines sin/cos/tan to expect degrees
        // (so sin(30) -> Math.sin(30 * PI/180) = 0.5).
        const wrapped = `(function(){const sin=(x)=>Math.sin((x)*Math.PI/180);const cos=(x)=>Math.cos((x)*Math.PI/180);const tan=(x)=>Math.tan((x)*Math.PI/180);const sqrt=Math.sqrt; return ${expr};})()`;

        const result = eval(wrapped);
        setDisplay(result.toString());
      } catch {
        setDisplay("Error");
      }
    } else if (value === "MC") {
      setMemory(0);
    } else if (value === "MR") {
      setDisplay(memory.toString());
    } else if (value === "M+") {
      setMemory(memory + Number(display));
    } else if (value === "M-") {
      setMemory(memory - Number(display));
    } else if (value === "±") {
      setDisplay((parseFloat(display) * -1).toString());
    } else if (["sin", "cos", "tan", "√"].includes(value)) {
      // append function with opening parenthesis for easier entry
      const toAdd = value === "√" ? "√(" : `${value}(`;
      setDisplay(display === "0" ? toAdd : display + toAdd);
    } else {
      setDisplay(display === "0" ? value : display + value);
    }
  };

  // ✅ Operator dasar di kanan (layout rapi)
  const buttons = [
    "C",
    "sin", "cos", "tan", "√", "x²",
    "%", "(", ")", "←", "÷",
    "7", "8", "9", "π", "×",
    "4", "5", "6", "e", "−",
    "1", "2", "3", "1/x", "+",
    "0", ".", "±", "CE", "=",
  ];

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold">Kalkulator</h1>
          <a href="/converter" className="text-sm text-blue-600 hover:underline">Konverter ↗</a>
        </div>
        <div className="flex justify-between mb-2 text-sm text-gray-500">
          <span>Mem: {memory}</span>
        </div>
        <div className="bg-gray-100 rounded-lg p-3 mb-4 text-right text-2xl font-semibold min-h-[60px] overflow-x-auto">
          {display}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {buttons.map((b) => (
            <button
              key={b}
              onClick={() => handleButton(b)}
              className={`py-3 rounded-xl text-lg font-medium shadow-sm transition-all
                ${
                  b === "="
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : ["+", "−", "×", "÷"].includes(b)
                    ? "bg-orange-400 text-white hover:bg-orange-500"
                    : ["sin", "cos", "tan", "√", "x²", "1/x", "π", "e"].includes(b)
                    ? "bg-gray-200 hover:bg-gray-300"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
