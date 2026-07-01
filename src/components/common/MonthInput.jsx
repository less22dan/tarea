import { forwardRef } from "react";

const MonthInput = forwardRef(({ value, onChange, error }, ref) => {
  const [year, month] = value ? value.split("-") : ["", ""];

  const meses = [
    "Enero","Febrero","Marzo","Abril","Mayo","Junio",
    "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const handleChange = (newYear, newMonth) => {
     onChange({ target: { value: `${newYear || ""}-${newMonth || ""}` } });
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <select
          className={`input ${error ? "border-red-400" : ""}`}
          value={month || ""}
          onChange={(e) => handleChange(year, e.target.value)}
        >
          <option value="">Mes...</option>
          {meses.map((m, i) => (
            <option key={i} value={String(i + 1).padStart(2, "0")}>{m}</option>
          ))}
        </select>

        <select
          className={`input ${error ? "border-red-400" : ""}`}
          value={year || ""}
          onChange={(e) => handleChange(e.target.value, month)}
        >
          <option value="">Año...</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>{y}</option>
          ))}
        </select>
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
});

MonthInput.displayName = "MonthInput";
export default MonthInput;
