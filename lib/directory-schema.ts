import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || null)
  .nullable()
  .optional();

export const directoryListingInputSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required."),
  lastName: z.string().trim().min(1, "Last name is required."),
  title: z.string().trim().min(1, "Title is required."),
  department: z.string().trim().min(1, "Department is required."),
  email: z.string().trim().toLowerCase().email("Valid email is required."),
  phone: optionalText,
  location: optionalText,
  bio: optionalText,
  profilePhotoUrl: z
    .string()
    .trim()
    .url("Profile photo must be a valid URL.")
    .min(1, "Profile photo URL is required."),
  isExecutive: z.boolean().default(false),
  managerId: optionalText,
});

export type DirectoryListingInput = z.infer<typeof directoryListingInputSchema>;
