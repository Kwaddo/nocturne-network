<<<<<<< HEAD
import { useState, FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { LoginRequest } from "@/types/dto/auth.dto";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import FlyingTransition from "./flyingTransition";

const LoginForm = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [isFlying, setIsFlying] = useState(false);
  const [formData, setFormData] = useState<LoginRequest>({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      const response = await login(formData);
      if (!response.success) {
        toast.error("Invalid Login Credentials");
        return;
      }

      toast.success("Login Successful!");
      setIsFlying(true); // Trigger fly animation
      setTimeout(() => {
        navigate("/"); // Navigate after animation
      }, 2500);
    } catch (error) {
      toast.error("Internal Server Error");
    }
  };

  return (
    <>
      <AnimatePresence>{isFlying && <FlyingTransition />}</AnimatePresence>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col w-full p-6 px-1 rounded-xl z-10 relative"
      >
        <Input
          id="email"
          type="text"
          name="email"
          value={formData.email}
          onChange={handleChange}
          label="Enter email or username"
          className={`${formData.email ? "border-neonBlue" : "border-gray-600"} focus:border-neonBlue`}
          labelClassName={`${formData.email ? "text-neonBlue" : "text-gray-400"} peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
          required
        />

        <Input
          id="password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          label="Enter password"
          className={`${formData.password ? "border-neonBlue" : "border-gray-600"} focus:border-neonBlue`}
          labelClassName={`${formData.password ? "text-neonBlue" : "text-gray-400"} peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
          required
        />

        <Button
          type="submit"
          disabled={isLoading}
          className="bg-transparent my-2 scale-99 hover:scale-100 focus:scale-100 border focus:font-bold border-gray-400 w-1/2 text-white py-2 self-center rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? "Logging in..." : "Submit"}
        </Button>
      </form>
    </>
  );
};

export default LoginForm;
=======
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
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-md"
      >
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Login to SOCIOPORT
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Password
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#00527A] text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
>>>>>>> moatazusama9/soc-13-implement-post-creation-and-viewing-api
