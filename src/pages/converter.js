"use client";
import { useState, useMemo, useEffect } from "react";

export default function ConverterPage() {
  // Temperature: Celsius <-> Fahrenheit <-> Kelvin
  const [tempValue, setTempValue] = useState(0);
  const [tempUnit, setTempUnit] = useState("C");

  // Length: Meter, Centimeter, Kilometer, Inch, Foot
  const [lenValue, setLenValue] = useState(1);
  const [lenUnit, setLenUnit] = useState("m");

  // Weight: Kilogram, Gram, Pound
  const [wtValue, setWtValue] = useState(1);
  const [wtUnit, setWtUnit] = useState("kg");

  // Currency: IDR (Rupiah), USD (Dollar), JPY (Yen)
  const [curValue, setCurValue] = useState(10000);
  const [curUnit, setCurUnit] = useState("IDR");
  // editable rates relative to 1 USD
  const [rates, setRates] = useState(() => {
    try {
      const raw = localStorage.getItem("conv_rates");
      return raw ? JSON.parse(raw) : { USD: 1, IDR: 15500, JPY: 110 };
    } catch {
      return { USD: 1, IDR: 15500, JPY: 110 };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("conv_rates", JSON.stringify(rates));
    } catch {}
  }, [rates]);

  // Helpers
  const toCelsius = (value, unit) => {
    if (unit === "C") return value;
    if (unit === "F") return ((value - 32) * 5) / 9;
    if (unit === "K") return value - 273.15;
    return value;
  };
  const fromCelsius = (value, toUnit) => {
    if (toUnit === "C") return value;
    if (toUnit === "F") return (value * 9) / 5 + 32;
    if (toUnit === "K") return value + 273.15;
    return value;
  };

  const tempConverted = useMemo(() => {
    const c = toCelsius(Number(tempValue), tempUnit);
    return fromCelsius(c, "C");
  }, [tempValue, tempUnit]);

  const convertTemp = (value, from, to) => {
    const c = toCelsius(Number(value), from);
    return fromCelsius(c, to);
  };

  // Length conversions: base unit meters
  const lengthFactors = {
    m: 1,
    cm: 0.01,
    km: 1000,
    in: 0.0254,
    ft: 0.3048,
  };
  const convertLength = (value, from, to) => {
    const meters = Number(value) * (lengthFactors[from] || 1);
    return meters / (lengthFactors[to] || 1);
  };

  // Weight conversions: base kg
  const weightFactors = { kg: 1, g: 0.001, lb: 0.45359237 };
  const convertWeight = (value, from, to) => {
    const kg = Number(value) * (weightFactors[from] || 1);
    return kg / (weightFactors[to] || 1);
  };

  // Currency conversion using rates (relative to 1 USD)
  const convertCurrency = (value, from, to) => {
    const v = Number(value);
    if (!isFinite(v)) return 0;
    const inUSD = v / (rates[from] || 1);
    return inUSD * (rates[to] || 1);
  };

  // UI helpers
  const fmt = (n) => {
    if (!isFinite(n)) return "NaN";
    return Math.round((n + Number.EPSILON) * 100000) / 100000;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-6 space-y-6">
        <h1 className="text-2xl font-bold">Konverter</h1>

        {/* Temperature */}
        <section className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Suhu</h2>
          <div className="flex gap-3">
            <input
              type="number"
              className="border rounded px-3 py-2 w-32"
              value={tempValue}
              onChange={(e) => setTempValue(e.target.value)}
            />
            <select
              value={tempUnit}
              onChange={(e) => setTempUnit(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="C">Celsius (°C)</option>
              <option value="F">Fahrenheit (°F)</option>
              <option value="K">Kelvin (K)</option>
            </select>

            <div className="ml-4 flex gap-4 items-center">
              <div>C: {fmt(convertTemp(tempValue, tempUnit, "C"))} °C</div>
              <div>F: {fmt(convertTemp(tempValue, tempUnit, "F"))} °F</div>
              <div>K: {fmt(convertTemp(tempValue, tempUnit, "K"))} K</div>
            </div>
          </div>
        </section>

        {/* Length */}
        <section className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Panjang</h2>
          <div className="flex gap-3 items-center">
            <input
              type="number"
              className="border rounded px-3 py-2 w-32"
              value={lenValue}
              onChange={(e) => setLenValue(e.target.value)}
            />
            <select
              value={lenUnit}
              onChange={(e) => setLenUnit(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="m">Meter (m)</option>
              <option value="cm">Centimeter (cm)</option>
              <option value="km">Kilometer (km)</option>
              <option value="in">Inch (in)</option>
              <option value="ft">Foot (ft)</option>
            </select>

            <div className="ml-4 grid grid-cols-2 gap-2">
              <div>m: {fmt(convertLength(lenValue, lenUnit, "m"))}</div>
              <div>cm: {fmt(convertLength(lenValue, lenUnit, "cm"))}</div>
              <div>km: {fmt(convertLength(lenValue, lenUnit, "km"))}</div>
              <div>in: {fmt(convertLength(lenValue, lenUnit, "in"))}</div>
              <div>ft: {fmt(convertLength(lenValue, lenUnit, "ft"))}</div>
            </div>
          </div>
        </section>

        {/* Weight */}
        <section className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Berat</h2>
          <div className="flex gap-3 items-center">
            <input
              type="number"
              className="border rounded px-3 py-2 w-32"
              value={wtValue}
              onChange={(e) => setWtValue(e.target.value)}
            />
            <select
              value={wtUnit}
              onChange={(e) => setWtUnit(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="kg">Kilogram (kg)</option>
              <option value="g">Gram (g)</option>
              <option value="lb">Pound (lb)</option>
            </select>

            <div className="ml-4 grid grid-cols-2 gap-2">
              <div>kg: {fmt(convertWeight(wtValue, wtUnit, "kg"))}</div>
              <div>g: {fmt(convertWeight(wtValue, wtUnit, "g"))}</div>
              <div>lb: {fmt(convertWeight(wtValue, wtUnit, "lb"))}</div>
            </div>
          </div>
        </section>

        {/* Currency */}
        <section className="p-4 bg-gray-100 rounded-lg">
          <h2 className="font-semibold mb-2">Mata Uang</h2>
          <div className="flex gap-3 items-center mb-3">
            <input
              type="number"
              className="border rounded px-3 py-2 w-36"
              value={curValue}
              onChange={(e) => setCurValue(e.target.value)}
            />
            <select
              value={curUnit}
              onChange={(e) => setCurUnit(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="IDR">Rupiah (IDR)</option>
              <option value="USD">Dollar (USD)</option>
              <option value="JPY">Yen (JPY)</option>
            </select>

            <div className="ml-4 grid grid-cols-1 gap-2">
              <div>IDR: {fmt(convertCurrency(curValue, curUnit, "IDR"))}</div>
              <div>USD: {fmt(convertCurrency(curValue, curUnit, "USD"))}</div>
              <div>JPY: {fmt(convertCurrency(curValue, curUnit, "JPY"))}</div>
            </div>
          </div>

          <div className="mt-2">
            <h3 className="font-medium mb-1">Edit kurs relatif ke 1 USD</h3>
            <div className="flex gap-2 items-center">
              <label className="text-sm">USD</label>
              <input
                type="number"
                value={rates.USD}
                onChange={(e) => setRates((r) => ({ ...r, USD: Number(e.target.value) }))}
                className="w-24 border rounded px-2 py-1"
              />
              <label className="text-sm">IDR</label>
              <input
                type="number"
                value={rates.IDR}
                onChange={(e) => setRates((r) => ({ ...r, IDR: Number(e.target.value) }))}
                className="w-32 border rounded px-2 py-1"
              />
              <label className="text-sm">JPY</label>
              <input
                type="number"
                value={rates.JPY}
                onChange={(e) => setRates((r) => ({ ...r, JPY: Number(e.target.value) }))}
                className="w-24 border rounded px-2 py-1"
              />
            </div>
          </div>
        </section>

        <div className="text-right text-sm text-gray-500"></div>
      </div>
    </div>
  );
}
