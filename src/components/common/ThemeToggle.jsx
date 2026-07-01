import { Sun, Moon } from "lucide-react";
import useThemeStore from "../../store/themeStore";

export default function ThemeToggle() {
  const { dark, toggle } = useThemeStore();
  return (
    <button onClick={toggle}
      className="w-9 h-9 rounded-lg flex items-center justify-center
        text-gray-500 dark:text-gray-400
        hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      title={dark ? "Modo claro" : "Modo oscuro"}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}