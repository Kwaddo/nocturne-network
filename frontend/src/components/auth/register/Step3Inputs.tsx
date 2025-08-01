import { inputColor, labelColor } from "@/lib/utils";
import Input from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ChangeEvent, useState } from "react";
import { RegisterRequest } from "@/types/dto/auth.dto";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react"; // Add this import for the chevron icon

const Step3Inputs = ({
  formData,
  handleChange,
  avatar,
  handleAvatarChange,
}: {
  formData: RegisterRequest;
  handleChange: (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => void;
  avatar: File | null;
  handleAvatarChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) => {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const dobValue = formData.date_of_birth
    ? new Date(formData.date_of_birth)
    : undefined;

  const handleDateSelect = (date: Date | undefined) => {
    handleChange({
      target: Object.assign(document.createElement("input"), {
        name: "date_of_birth",
        value: date ? format(date, "yyyy-MM-dd") : "",
      }),
    } as ChangeEvent<HTMLInputElement>);
    setCalendarOpen(false);
  };

  return (
    <>
      <Input
        id="nickname"
        name="nickname"
        label="Enter nickname (optional)"
        value={formData.nickname}
        onChange={handleChange}
        minLength={2}
        maxLength={20}
        className={inputColor(formData.nickname || "")}
        labelClassName={labelColor(formData.nickname || "")}
      />
      <Input
        id="about_me"
        name="about_me"
        label="About me (optional)"
        value={formData.about_me}
        onChange={handleChange}
        maxLength={500}
        className={inputColor(formData.about_me || "")}
        labelClassName={labelColor(formData.about_me || "")}
      />
      <div className="flex items-center gap-6">
        {/* Gender */}
        <div className="w-full max-w-xs flex-1 min-w-0">
          <label
            htmlFor="gender"
            className={`${
              formData.gender
                ? "text-[var(--neon-color)]"
                : "text-[var(--text)]"
            } peer-placeholder-shown:text-[var(--placeholder-500)] peer-focus:text-[var(--neon-color)]`}
          >
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
            className={`w-full placeholder-shown:text-[var(--text)] cursor-pointer outline-none bg-transparent border rounded-lg px-2 py-2 appearance-none text-[var(--text)] ${inputColor(
              formData.gender
            )}`}
            style={{
              backgroundColor: "transparent",
            }}
          >
            <option
              value=""
              disabled
              className="bg-[var(--gray-900)] text-[var(--text)]"
            >
              Select Gender
            </option>
            <option
              value="Male"
              className="bg-[var(--gray-900)] text-[var(--text)]"
            >
              Male
            </option>
            <option
              value="Female"
              className="bg-[var(--gray-900)] text-[var(--text)]"
            >
              Female
            </option>
          </select>
        </div>

        {/* Vertical Divider */}
        <div className="h-10 flex items-center">
          <div className="w-px h-25 bg-gradient-to-t mt-3 from-transparent via-[var(--text)]/40 to-transparent" />
        </div>

        {/* Date of Birth */}
        <div className="w-full max-w-xs flex-1 min-w-0">
          <label
            htmlFor="date_of_birth"
            className={`${
              formData.date_of_birth
                ? "text-[var(--neon-color)]"
                : "text-[var(--text)]"
            } peer-placeholder-shown:text-[var(--placeholder-500)] peer-focus:text-[var(--neon-color)]`}
          >
            Date of Birth
          </label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                className={`w-full border text-md cursor-pointer border-[var(--placeholder-600)] justify-start text-left font-normal ${
                  !dobValue
                    ? "text-[var(--text)]"
                    : "border-[var(--neon-color)] text-[var(--text)]"
                }`}
                onClick={() => setCalendarOpen((open) => !open)}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={calendarOpen}
              >
                <span>
                  {dobValue ? format(dobValue, "yyyy-MM-dd") : "Pick a date"}
                </span>
                <ChevronDown className="ml-2 w-4 h-4 text-gray-400" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[11rem] max-w-[90vw] p-0 bg-[var(--from-fog)] border border-[var(--gray-700)] shadow-lg rounded-xl"
              align="center"
              sideOffset={8}
            >
              <Calendar
                mode="single"
                selected={dobValue}
                onSelect={handleDateSelect}
                className="rounded-md border bg-[var(--from-fog)] text-[var(--text)] w-full
    [&_select]:bg-[#001a2e] [&_select]:text-white [&_option]:bg-[#001a2e] [&_option]:text-white"
                captionLayout="dropdown"
                fromYear={1900}
                toYear={new Date().getFullYear()}
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Upload Avatar */}
      <div className="flex flex-col mt-7 mb-2 ml-0">
        <label
          className={
            avatar ? "text-[var(--neon-color)] mb-2" : "text-[var(--text)] mb-2"
          }
        >
          Upload Avatar (optional)
        </label>
        <div className="flex justify-center items-center gap-4">
          <label htmlFor="avatar" className="cursor-pointer">
            <div className="w-15.5 h-15.5 rounded-full overflow-hidden transition-all duration-200 flex items-center justify-center">
              {avatar ? (
                <img
                  src={URL.createObjectURL(avatar)}
                  alt="avatar preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <img src="/moataz.svg" alt="Upload" title="Moataz" />
              )}
            </div>
          </label>
          <span className="text-sm text-[var(--text)] cursor-default">
            Click logo to upload
          </span>
        </div>
        <input
          id="avatar"
          name="avatar"
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
        />
      </div>
    </>
  );
};

export default Step3Inputs;
