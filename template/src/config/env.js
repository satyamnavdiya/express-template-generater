import 'dotenv/config';
import { z } from 'zod';

/**
 * Zod schema that validates all required environment variables at startup.
 * If any variable is missing or invalid, the application will throw immediately,
 * preventing a "partially configured" runtime state.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z
    .string()
    .min(1)
    .transform((val) => parseInt(val, 10))
    .pipe(z.number().positive()),
  MONGO_URI: z.string().url({ message: 'MONGO_URI must be a valid URL' }),
  ALLOWED_ORIGINS: z
    .string()
    .optional()
    .default('http://localhost:3000')
    .transform((val) => val.split(',').map((o) => o.trim())),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables detected:');
  console.error(parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

/**
 * @type {z.infer<typeof envSchema>}
 * Exported typed environment config for use throughout the app.
 */
export const env = parsedEnv.data;
