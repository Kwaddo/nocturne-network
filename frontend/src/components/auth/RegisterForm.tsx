<<<<<<< HEAD
import { useState, ChangeEvent, FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RegisterRequest } from "@/types/dto/auth.dto";
import { flattenZodErrors } from "@/lib/utils";
import Button from "@/components/ui/button";
import { toast } from "sonner";
import { registerSchema } from "@/lib/schemas";
import RegisterProgressBar from "./RegisterProgressBar";
import Step1Inputs from "./Step1Inputs";
import Step3Inputs from "./Step3Inputs";
import Step2Inputs from "./Step2Inputs";
import { FaUser, FaLock, FaIdBadge } from "react-icons/fa";

const steps = [<FaUser />, <FaLock />, <FaIdBadge />];

const RegisterForm = () => {
  const { register, isLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<RegisterRequest>({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    date_of_birth: "",
    username: "",
    nickname: "",
    gender: "",
    about_me: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === "date_of_birth") {
      const isoDate = value ? new Date(value + "T00:00:00").toISOString() : "";
      setFormData((prev) => ({ ...prev, [name]: isoDate }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setAvatar(e.target.files[0]);
  };

  const handleNext = () => {
    if (step < steps.length - 1) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = registerSchema.safeParse({ ...formData, confirmPassword });
    if (!result.success) {
      flattenZodErrors(result.error.format()).forEach((msg) => {
        if (typeof msg === "string") toast.error(msg);
      });
      return;
    }
    try {
      // If avatar is used, use FormData here
      const response = await register(formData);
      if (!response.success) toast.error(response.message);
      else toast.success("Account created successfully!");
    } catch (error) {
      toast.error((error as Error).message || "Registration failed");
    }
  };

  const renderStepInputs = () => {
    switch (step) {
      case 0:
        return <Step1Inputs formData={formData} handleChange={handleChange} />;
      case 1:
        return (
          <Step2Inputs
            formData={formData}
            handleChange={handleChange}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
          />
        );
      case 2:
        return (
          <Step3Inputs
            formData={formData}
            handleChange={handleChange}
            avatar={avatar}
            handleAvatarChange={handleAvatarChange}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-8 p-6 text-white">
      {/* Progress Bar */}
      <RegisterProgressBar steps={steps} step={step} />

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-[0.5rem]">
        
        {/* Inputs */}
        {renderStepInputs()}

        <span className="h-px bg-gradient-to-r from-transparent via-gray-400/40 to-transparent" />
        <div className="flex justify-between mt-4">
          {step > 0 && (
            <Button type="button" onClick={handleBack}>
              Back
            </Button>
          )}
          {step < steps.length - 1 && (
            <Button type="button" onClick={handleNext} className="ml-auto">
              Next
            </Button>
          )}
          {step === steps.length - 1 && (
            <Button
              type="submit"
              disabled={isLoading}
              className="border-gray-400 hover:border-gray-300 focus:border-gray-300 focus:font-bold transition-all"
            >
              {isLoading ? "Creating..." : "Create"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
};

export default RegisterForm;
=======
import { useState, ChangeEvent, FormEvent } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { RegisterRequest } from "../../types/dto/auth.dto";

const RegisterForm: React.FC = () => {
  const { register, isLoading } = useAuth();
  const [formData, setFormData] = useState<RegisterRequest>({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    date_of_birth: "",
    username: "",
    nickname: "",
    gender: "",
    about_me: "",
  });
  const [error, setError] = useState<string>("");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "date_of_birth") {
      if (value) {
        const isoDate = new Date(value + "T00:00:00").toISOString();
        setFormData({
          ...formData,
          [name]: isoDate,
        });
      } else {
        setFormData({
          ...formData,
          [name]: "",
        });
      }
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const response = await register(formData);
      if (!response.success) {
        setError(response.message);
      }
    } catch (error) {
      const RegisterError = error as Error;
      setError(RegisterError.message || "Registration failed");
    }
  };

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-lg shadow-md"
      >
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Join SOCIOPORT
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">
              First Name
            </label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Last Name
            </label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
              required
            />
          </div>
        </div>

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

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Username
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="mb-4">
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

        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Date of Birth
          </label>
          <input
            type="date"
            name="date_of_birth"
            value={
              formData.date_of_birth && formData.date_of_birth !== ""
                ? formData.date_of_birth.includes("T")
                  ? formData.date_of_birth.split("T")[0]
                  : formData.date_of_birth
                : ""
            }
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Gender
          </label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#00527A] text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </div>
  );
};

export default RegisterForm;
>>>>>>> moatazusama9/soc-13-implement-post-creation-and-viewing-api
