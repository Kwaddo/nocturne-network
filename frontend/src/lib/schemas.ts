import { z } from "zod";

export const registerSchema = z
  .object({
    email: z.string().email({ message: "Invalid email address" }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters long" }),
    confirmPassword: z.string(),
    first_name: z.string().min(1, { message: "First name is required" }),
    last_name: z.string().min(1, { message: "Last name is required" }),
    username: z
      .string()
      .min(3, { message: "Username must be at least 3 characters long" }),
    nickname: z.string().optional(),
    gender: z.string().min(1, { message: "Gender is required" }),
    date_of_birth: z
      .string()
      .min(1, { message: "Date of birth is required" })
      .refine(
        (dob) => {
          const today = new Date();
          const birthDate = new Date(dob);
          const age = today.getFullYear() - birthDate.getFullYear();
          const m = today.getMonth() - birthDate.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            return age - 1 >= 13;
          }
          return age >= 13;
        },
        { message: "You must be at least 13 years old" }
      ),
    about_me: z.string().optional(),
    avatar: z
      .any()
      .refine((file) => file instanceof File && file.size <= 2 * 1024 * 1024, {
        message: "Avatar must be under 2MB",
      })
      .refine(
        (file) =>
          file instanceof File &&
          ["image/jpeg", "image/png", "image/jpg"].includes(file.type),
        { message: "Only JPG, JPEG, or PNG images are allowed" }
      )
      .optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string(),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long" }),
});
