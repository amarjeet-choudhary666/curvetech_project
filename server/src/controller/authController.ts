import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import prisma from "../lib/prisma";
import bcrypt from "bcrypt";
import { ApiResponse } from "../utils/apiResponse";
import { signupSchema, loginSchema } from '../validation/schema';
import { email } from "zod";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt";

export const register = asyncHandler(async (req, res) => {
    const result = signupSchema.safeParse(req.body);

    if (!result.success) {
        throw new ApiError(400, result.error.message);
    }

    const { name, email, password } = result.data;

    if (await prisma.user.findUnique({ where: { email } })) {
        throw new ApiError(400, "Email already exists");
    }

    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
        throw new ApiError(400, "Email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true
        }
    });

    if (!user) {
        throw new ApiError(500, "Something went wrong");
    }

    return res.status(201).json(
        new ApiResponse(200, user, "User created successfully")
    );
})

export const resgiterAsAdmin = asyncHandler(async (req, res) => {
    const result = signupSchema.safeParse(req.body);

    if(!result.success){
        throw new ApiError(400, result.error.message);
    }

    const { name, email, password } = result.data;

    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
        throw new ApiError(400, "Email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if(!hashedPassword){
        throw new ApiError(500, "Something went wrong");
    }

    const admin = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            role: "ADMIN"
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            updatedAt: true
        }
    });

    if (!admin) {
        throw new ApiError(500, "Something went wrong");
    }

    return res.status(201).json(
        new ApiResponse(200, admin, "admin created successfully")
    );
})

export const loginUser = asyncHandler(async (req, res) => {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
        throw new ApiError(400, result.error.message);
    }

    const { email, password } = result.data;

    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    }
    )

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
    }

    const accessToken = generateAccessToken(user.id)
    const refreshToken = generateRefreshToken(user.id)

    if (!accessToken || !refreshToken) {
        throw new ApiError(500, "Something went wrong");
    }

    await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            refreshToken: refreshToken
        }
    })

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // only send over HTTPS in production
        sameSite: "strict", // CSRF protection
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
        path: "/", // ensure cookie is valid for entire API
    });


    const userResponse = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        refreshToken: user.refreshToken,
        accessToken: accessToken,
        createdAt: user.createdAt
    };

    res.status(200).json(
        new ApiResponse(200, userResponse, "Login successful")
    );
})