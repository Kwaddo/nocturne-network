import { useState, ChangeEvent, FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { RegisterRequest } from "@/types/dto/auth.dto";
import { flattenZodErrors } from "@/lib/utils";
import Button from "@/components/ui/button";
import { toast } from "sonner";
import { registerSchema } from "@/lib/schemas";
import RegisterProgressBar from "./register/RegisterProgressBar";
import Step1Inputs from "./register/Step1Inputs";
import Step3Inputs from "./register/Step3Inputs";
import Step2Inputs from "./register/Step2Inputs";
import { FaUser, FaLock, FaIdBadge } from "react-icons/fa";

const steps = [<FaUser />, <FaLock />, <FaIdBadge />];

const RegisterForm = ({ handleRegisterSuccess }: {handleRegisterSuccess: () => void}) => {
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
      else {
        toast.success("Account created successfully!"); 
        handleRegisterSuccess();
      }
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
