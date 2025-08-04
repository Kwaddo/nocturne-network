import { useState, FormEvent, ChangeEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { LoginRequest } from "@/types/dto/auth.dto";
import Button from "@/components/ui/defaultbutton";
import Input from "@/components/ui/input";

const LoginForm = ({
  handleLoginSuccess,
}: {
  handleLoginSuccess: () => void;
}) => {
  const { login, isLoading } = useAuth();
  const [formData, setFormData] = useState<LoginRequest>({
    email: "",
    password: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    await login(formData);
    handleLoginSuccess();
  };

  return (
    <>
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
          maxLength={64}
          className={`${
            formData.email
              ? "border-[var(--neon-color)]"
              : "border-[var(--placeholder-500)]"
          } focus:border-[var(--neon-color)]`}
          labelClassName={`${
            formData.email ? "text-[var(--neon-color)]" : "text-[var(--text)]"
          } peer-placeholder-shown:text-[var(--placeholder-500)] peer-focus:text-[var(--neon-color)]`}
          required
        />

        <Input
          id="password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          minLength={8}
          maxLength={64}
          label="Enter password"
          className={`${
            formData.password
              ? "border-[var(--neon-color)]"
              : "border-[var(--placeholder-500)]"
          } focus:border-[var(--neon-color)]`}
          labelClassName={`${
            formData.password
              ? "text-[var(--neon-color)]"
              : "text-[var(--text)]"
          } peer-placeholder-shown:text-[var(--placeholder-500)] peer-focus:text-[var(--neon-color)]`}
          required
        />

        <Button
          type="submit"
          disabled={isLoading}
          className="bg-transparent my-2 scale-99 hover:scale-100 focus:scale-100 border focus:font-bold border-[var(--text)] w-1/2 text-[var(--text)] py-2 self-center rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? "Logging in..." : "Submit"}
        </Button>
      </form>
    </>
  );
};

export default LoginForm;
