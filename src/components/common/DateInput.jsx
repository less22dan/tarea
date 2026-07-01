import { forwardRef } from "react";

// Input de fecha compatible con todos los navegadores
// Acepta value en formato YYYY-MM-DD y muestra DD/MM/YYYY
const DateInput = forwardRef(({ value, onChange, error, ...props }, ref) => {
  return (
    <div>
      <input
        ref={ref}
        type="date"
        value={value || ""}
        onChange={onChange}
        className={`input ${error ? "border-red-400 focus:ring-red-400" : ""}`}
        style={{ colorScheme: "auto" }}
        {...props}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
});

DateInput.displayName = "DateInput";
export default DateInput;