import { inputColor, labelColor } from "@/lib/utils";
import Input from "@/components/ui/input";
import { RegisterRequest } from "@/types/dto/auth.dto";
import { ChangeEvent } from "react";

const Step2Inputs = (props: {
    formData: RegisterRequest;
    handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    confirmPassword: string;
    setConfirmPassword: (value: string) => void;
}) => {
    const { formData, handleChange, confirmPassword, setConfirmPassword } = props;
    return (
        <>
            <Input
                id="email"
                name="email"
                type="email"
                label="Enter email"
                value={formData.email}
                onChange={handleChange}
                required
                className={inputColor(formData.email)}
                labelClassName={labelColor(formData.email)}
            />
            <Input
                id="password"
                name="password"
                type="password"
                label="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
                className={inputColor(formData.password)}
                labelClassName={labelColor(formData.password)}
            />
            <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                label="Re-enter Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={inputColor(confirmPassword)}
                labelClassName={labelColor(confirmPassword)}
            />
        </>
    );
};

export default Step2Inputs;
