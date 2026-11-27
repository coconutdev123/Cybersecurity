// @ts-ignore: add the 'zod' package to the project's dependencies before running
import * as z from "zod";

const WhiteListSchema = z.object({
    username: z.string()
    .min(3).max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Username may only contain letters, numbers, and underscores'),

    email: z.string().email().max(100),
    age: z.number().int().min(0).max(120),
    sortField: z.enum(['name', 'date', 'status']),
});