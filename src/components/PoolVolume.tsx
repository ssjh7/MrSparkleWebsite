"use client";
import { useState, type FormEvent } from "react";

type Shape = "rectangle" | "oval" | "round";
const m = (f: FormData, name: string) => Number(f.get(name));
const measure = (n: number) => Number.isFinite(n) && n > 0 && n <= 100;
const number = new Intl.NumberFormat("en-AU", { maximumFractionDigits: 0 });

export function PoolVolume() {
  const [shape, setShape] = useState<Shape>("rectangle");
  const [result, setResult] = useState("");
  const [error, setError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const length = m(data, "length"), width = m(data, "width"), depth = m(data, "depth");
    if (!measure(length) || (shape !== "round" && !measure(width)) || !Number.isFinite(depth) || depth <= 0 || depth > 10) {
      setError(true); setResult("Enter valid measurements in metres before calculating."); return;
    }
    const area = shape === "round" ? Math.PI * (length / 2) ** 2
      : shape === "oval" ? Math.PI * length * width / 4 : length * width;
    setError(false);
    setResult(number.format(Math.round(area * depth * 1000)) + " litres (approx.)");
  }

  const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:outline-2 focus:outline-offset-2 focus:outline-sky-600";
  const label = "grid gap-2 text-sm font-bold text-slate-700";
  return (
    <form className="rounded-3xl border border-sky-100 bg-white p-6 shadow-lg sm:p-8" method="post" onSubmit={submit} onInput={() => setResult("")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label + " sm:col-span-2"}>Pool shape<select className={field} value={shape} onChange={(e) => {setShape(e.target.value as Shape);setResult("");}}>
          <option value="rectangle">Rectangular</option><option value="oval">Oval (ellipse)</option><option value="round">Round</option>
        </select></label>
        <label className={label}>{shape === "round" ? "Diameter (m)" : "Length (m)"}<input className={field} name="length" type="number" min="0.01" max="100" step="any" placeholder="e.g. 8" required /></label>
        {shape !== "round" && <label className={label}>Width (m)<input className={field} name="width" type="number" min="0.01" max="100" step="any" placeholder="e.g. 4" required /></label>}
        <label className={label}>Average water depth (m)<input className={field} name="depth" type="number" min="0.01" max="10" step="any" placeholder="e.g. 1.5" required aria-describedby="depthHelp" /></label>
      </div>
      <p id="depthHelp" className="mt-3 text-sm text-slate-600">Measure water depth, not wall height. For a steady slope, average the shallow and deep water depths.</p>
      <button type="submit" className="mt-4 rounded-full bg-sky-950 px-5 py-3 font-bold text-white hover:bg-sky-800">Calculate pool volume</button>
      {result && <p className={"mt-4 rounded-xl px-4 py-3 font-bold " + (error ? "bg-amber-50 text-amber-950" : "bg-cyan-50 text-sky-950")} role="status">{result}</p>}
    </form>
  );
}
