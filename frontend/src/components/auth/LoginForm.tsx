import { useState, FormEvent, FC } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { LoginRequest } from "../../types/dto/auth.dto";

const LoginForm: FC = () => {
  const { login, isLoading } = useAuth();
  const [formData, setFormData] = useState<LoginRequest>({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const response = await login(formData);
      if (!response.success) {
        setError(response.message);
      }
    } catch (error) {
      const LoginError = error as Error;
      setError(LoginError.message || "Login failed");
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <form
        onSubmit={handleSubmit}
        className="p-8 rounded-xl z-10 relative bg-[#0c1924cc]"
        style={{
          minWidth: 320,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {error && (
          <div className="bg-[#2a1a1a] text-red-400 border border-red-500/30 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Email Field */}
        <div className="mb-6 relative w-full">
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder=" "
            className={`peer w-full bg-transparent text-white p-3.5 border rounded-2xl focus:outline-none transition-all
          ${formData.email ? "border-blue-400" : "border-gray-600"}
          focus:border-blue-400`}
            required
          />
          <label
            htmlFor="email"
            className={`absolute text-sm left-4 top-[-10px] transition-all px-1
          peer-placeholder-shown:top-4 peer-placeholder-shown:text-base
          peer-focus:top-[-10px] peer-focus:text-sm
          ${formData.email ? "text-blue-400" : "text-gray-400"}
          peer-placeholder-shown:text-gray-500 peer-focus:text-blue-400 cursor-text bg-[#0c1924]`}
          >
            Enter email or username
          </label>
        </div>

        {/* Password Field */}
        <div className="mb-6 relative w-full">
          <input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder=" "
            className={`peer w-full bg-transparent text-white p-3.5 border rounded-2xl focus:outline-none transition-all
          ${formData.password ? "border-blue-400" : "border-gray-600"}
          focus:border-blue-400`}
            required
          />
          <label
            htmlFor="password"
            className={`absolute text-sm left-4 top-[-10px] transition-all px-1
          peer-placeholder-shown:top-4 peer-placeholder-shown:text-base
          peer-focus:top-[-10px] peer-focus:text-sm
          ${formData.password ? "text-blue-400" : "text-gray-400"}
          peer-placeholder-shown:text-gray-500 peer-focus:text-blue-400 cursor-text bg-[#0c1924]`}
          >
            Enter password
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="bg-button w-1/2 text-white py-2 px-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow"
        >
          {isLoading ? "Logging in..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
