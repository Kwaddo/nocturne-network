import { inputColor, labelColor } from "@/lib/utils";
import Input from "@/components/ui/input";
import { RegisterRequest } from "@/types/dto/auth.dto";
import { ChangeEvent } from "react";

const Step1Inputs = (props: {
    formData: RegisterRequest;
    handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}) => {
    const { formData, handleChange } = props;
    return (
        <>
            <Input
                id="username"
                name="username"
                label="Enter username"
                value={formData.username}
                onChange={handleChange}
                required
                className={inputColor(formData.username)}
                labelClassName={labelColor(formData.username)}
            />
            <Input
                id="first_name"
                name="first_name"
                label="Enter first name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className={inputColor(formData.first_name)}
                labelClassName={labelColor(formData.first_name)}
            />
            <Input
                id="last_name"
                name="last_name"
                label="Enter last name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className={inputColor(formData.last_name)}
                labelClassName={labelColor(formData.last_name)}
            />
        </>
    );
}

export default Step1Inputs;