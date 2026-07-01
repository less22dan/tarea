import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { Building2, Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { login } from "../api/auth";
import useAuthStore from "../store/authStore";
import ThemeToggle from "../components/common/ThemeToggle";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login: setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    mode: "onBlur",
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await login(data);
      const { token, email, nombre, rol } = res.data.data;
      setAuth(token, { email, nombre, rol });
      toast.success(`Bienvenido, ${nombre}`);
      navigate(rol === "ADMIN" ? "/admin" : "/inquilino");
    } catch (err) {
      toast.error(err.response?.data?.message || "Credenciales incorrectas");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100
                    dark:from-gray-950 dark:to-gray-900
                    flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl
                      border border-gray-200 dark:border-gray-700
                      w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center
                          justify-center mb-3 shadow-lg">
            <Building2 className="text-white" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">tareauni</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Sistema de universidad.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="label">Correo electrónico</label>
            <input
              type="email"
              autoComplete="email"
              className={`input ${errors.email ? "border-red-400 focus:ring-red-400" : ""}`}
              placeholder="correo@ejemplo.com"
              {...register("email", {
                required: "El correo es requerido",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Ingresa un correo válido"
                }
              })}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="label">Contraseña</label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                className={`input pr-10 ${errors.password ? "border-red-400 focus:ring-red-400" : ""}`}
                placeholder="••••••••"
                {...register("password", {
                  required: "La contraseña es requerida",
                  minLength: { value: 4, message: "Mínimo 4 caracteres" }
                })}
              />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3">
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Iniciando sesión..." : "Iniciar sesión"}
          </button>
        </form>
      </div>
    </div>
  );
}