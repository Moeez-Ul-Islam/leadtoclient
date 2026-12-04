import { createClient } from "@neondatabase/neon-js";

export const neonAuthUrl = process.env.NEXT_PUBLIC_NEON_AUTH_URL || "https://ep-rough-sound-be0h6yh5.neonauth.c-9.us-east-2.aws.neon.tech/neondb/auth";
export const neonDataApiUrl = process.env.NEXT_PUBLIC_NEON_DATA_API_URL || "https://ep-rough-sound-be0h6yh5.apirest.c-9.us-east-2.aws.neon.tech/neondb/rest/v1";

export const neonClient = createClient({
  auth: { url: neonAuthUrl },
  dataApi: { url: neonDataApiUrl },
});
