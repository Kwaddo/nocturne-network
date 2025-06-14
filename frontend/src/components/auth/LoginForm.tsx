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
    } catch {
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
          className={`${
            formData.email ? "border-neonBlue" : "border-gray-600"
          } focus:border-neonBlue`}
          labelClassName={`${
            formData.email ? "text-neonBlue" : "text-gray-400"
          } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
          required
        />

        <Input
          id="password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          label="Enter password"
          className={`${
            formData.password ? "border-neonBlue" : "border-gray-600"
          } focus:border-neonBlue`}
          labelClassName={`${
            formData.password ? "text-neonBlue" : "text-gray-400"
          } peer-placeholder-shown:text-gray-500 peer-focus:text-neonBlue`}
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
