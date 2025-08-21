import { z } from "zod";

export const idParamSchema = z.object({
    id: z.string().uuid("Invalid id format"),
});

export const paginationQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sort: z
        .enum(["createdAt", "updatedAt", "lastActiveAt"])
        .default("createdAt")
        .optional(),
    order: z.enum(["asc", "desc"]).default("desc").optional(),
});

export const signupSchema = z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    password: z
        .string()
        .min(8)
        .max(128)
        .regex(/[A-Z]/, "Must include an uppercase letter")
        .regex(/[a-z]/, "Must include a lowercase letter")
        .regex(/\d/, "Must include a number")
        .regex(/[^A-Za-z0-9]/, "Must include a symbol"),
    role: z.enum(["user", "admin"]).default("user"),
});

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

const statusNormalizer = z
    .string()
    .trim()
    .transform((s) => s.toLowerCase())
    .pipe(z.enum(["active", "inactive"]))
    .transform((s) => (s === "active" ? "ACTIVE" : "INACTIVE"));

export const deviceCreateSchema = z.object({
    name: z.string().min(2).max(100),

    type: z.string().min(2).max(50),
    status: statusNormalizer.default("ACTIVE"),
});

export const deviceListQuerySchema = paginationQuerySchema
    .extend({
        type: z.string().min(1).max(50).optional(),
        status: z
            .string()
            .optional()
            .transform((s) => (s ? s.toLowerCase() : s))
            .refine((s) => !s || s === "active" || s === "inactive", {
                message: "status must be 'active' or 'inactive'",
            }),
    })
    .partial();

export const deviceUpdateSchema = z
    .object({
        name: z.string().min(2).max(100).optional(),
        type: z.string().min(2).max(50).optional(),
        status: statusNormalizer.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Provide at least one field to update",
    });

export const heartbeatSchema = z.object({
    status: statusNormalizer.default("ACTIVE"),
});

export const deviceLogCreateSchema = z.object({
    event: z.string().min(1).max(50), // e.g., "units_consumed"
    value: z.number().finite().optional(), // optional to allow non-numeric events
    timestamp: z.coerce.date().optional(),
});

export const deviceLogsQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const usageQuerySchema = z.object({
    range: z
        .string()
        .regex(/^\d+(h|d)$/i, "range must look like '24h' or '7d'")
        .transform((s) => s.toLowerCase())
        .default("24h"),
});
