import { z } from "zod";
import { emailField, passwordField } from "../../common/validators.js";

export const signinSchema = z.object({ email: emailField, password: passwordField });
