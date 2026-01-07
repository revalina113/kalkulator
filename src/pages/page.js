"use client";
import { useState } from "react";

export default function Page() {
  const [display, setDisplay] = useState("0");
  const [memory, setMemory] = useState(0);
  const [autoCloseNotice, setAutoCloseNotice] = useState(false);

  const operators = ["+", "−", "×", "÷"];

  const handleButton = (value) => {
    if (value === "C") {
      setDisplay("0");
      return;
    }

    if (value === "CE") {
      setDisplay((prev) => prev.slice(0, -1) || "0");
      return;
    }

    if (value === "←") {
      setDisplay((prev) => prev.slice(0, -1) || "0");
      return;
    }

    if (value === "MC") {
      setMemory(0);
      return;
    }

    if (value === "MR") {
      setDisplay(memory.toString());
      return;
    }

    if (value === "M+") {
      setMemory((m) => m + Number(display));
      return;
    }

    if (value === "M-") {
      setMemory((m) => m - Number(display));
      return;
    }

    if (value === "±") {
      setDisplay(String(parseFloat(display) * -1));
      return;
    }

    if (["sin", "cos", "tan", "√"].includes(value)) {
      const toAdd = value === "√" ? "√(" : `${value}(`;
      setDisplay((prev) => (prev === "0" ? toAdd : prev + toAdd));
      return;
    }

    if (value === ")") {
      const open = (display.match(/\(/g) || []).length;
      const close = (display.match(/\)/g) || []).length;
      if (open > close) {
        setDisplay((prev) => (prev === "0" ? ")" : prev + ")"));
      }
      return;
    }

    if (value === "=") {
      try {
        const open = (display.match(/\(/g) || []).length;
        const close = (display.match(/\)/g) || []).length;
        let exprDisplay =
          open > close ? display + ")".repeat(open - close) : display;

        if (exprDisplay !== display) {
          setAutoCloseNotice(true);
          setTimeout(() => setAutoCloseNotice(false), 1500);
        }

        if (/[+\-*/÷×]$/.test(exprDisplay)) {
          setDisplay("Error");
          return;
        }

        const expr = exprDisplay
          .replace(/÷/g, "/")
          .replace(/×/g, "*")
          .replace(/−/g, "-")
          .replace(/π/g, "Math.PI")
          .replace(/e/g, "Math.E")
          .replace(/√/g, "Math.sqrt")
          .replace(/x²/g, "**2")
          .replace(/(\d+(?:\.\d+)?)%/g, "($1/100)")
          .replace(/1\/x/g, "1/");

        const wrapped = `(function(){
          const sin=x=>Math.sin(x*Math.PI/180);
          const cos=x=>Math.cos(x*Math.PI/180);
          const tan=x=>Math.tan(x*Math.PI/180);
          return ${expr};
        })()`;

        const result = eval(wrapped);

        if (!isFinite(result)) {
          setDisplay(String(result));
        } else {
          setDisplay(String(result));
        }
      } catch {
        setDisplay("0");
      }
      return;
    }

    // =========================
    // INPUT ANGKA & OPERATOR
    // =========================
    setDisplay((prev) => {
      // angka 0–9
      if (/^\d$/.test(value)) {
        return prev === "0" ? value : prev + value;
      }

      // operator (WAJIB simpan 0)
      if (operators.includes(value)) {
        if (operators.includes(prev.slice(-1))) return prev; // cegah ++ ××
        return prev + value;
      }

      // titik & lainnya
      return prev === "0" ? value : prev + value;
    });
  };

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
        <h1 className="text-2xl font-bold mb-2">Kalkulator</h1>

        {autoCloseNotice && (
          <div className="mb-2 text-sm text-yellow-700 bg-yellow-100 rounded px-2 py-1">
            Auto-closed parentheses
          </div>
        )}

        <div className="bg-gray-100 rounded-lg p-3 mb-4 text-right text-2xl font-semibold min-h-[60px]">
          {display}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {buttons.map((b) => (
            <button
              key={b}
              onClick={() => handleButton(b)}
              className={`py-3 rounded-xl text-lg font-medium
                ${
                  b === "="
                    ? "bg-blue-500 text-white"
                    : operators.includes(b)
                    ? "bg-orange-400 text-white"
                    : "bg-gray-200"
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
