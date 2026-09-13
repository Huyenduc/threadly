import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat.js";
import utc from "dayjs/plugin/utc.js";
import { z } from "zod";

dayjs.extend(customParseFormat);
dayjs.extend(utc);

const USERNAME_PATTERN = /^(?!.*\.\.)[a-z0-9_][a-z0-9._]{3,28}[a-z0-9_]$/;
const BIRTHDAY_FORMAT = "YYYY-MM-DD";

export const usernameSchema = z
  .string({ error: "Username is required" })
  .transform((value) => value.trim().toLowerCase())
  .pipe(
    z.string().regex(USERNAME_PATTERN, {
      error:
        "Username must be 5-30 characters, contain only letters, numbers, periods, or underscores, and cannot start or end with a period or contain consecutive periods",
    }),
  );

const birthdaySchema = z
  .string({ error: "Birthday is required" })
  .refine((value) => dayjs.utc(value, BIRTHDAY_FORMAT, true).isValid(), {
    error: `Birthday must be a valid date using the ${BIRTHDAY_FORMAT} format`,
  })
  .refine(
    (value) =>
      !dayjs.utc(value, BIRTHDAY_FORMAT, true).isAfter(dayjs.utc(), "day"),
    { error: "Birthday cannot be in the future" },
  )
  .transform((value) =>
    dayjs.utc(value, BIRTHDAY_FORMAT, true).startOf("day").toDate(),
  );

export const completeOnboardingSchema = z.object({
  username: usernameSchema,
  birthday: birthdaySchema,
});
