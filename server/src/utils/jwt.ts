import jwt from 'jsonwebtoken';
import { ApiError } from './apiError';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

export const generateAccessToken = (userId: string) => {
    return jwt.sign({ userId }, ACCESS_TOKEN_SECRET!, { expiresIn: "40m" })
}

export const generateRefreshToken = (userId: string) => {
    return jwt.sign({ userId }, REFRESH_TOKEN_SECRET!, { expiresIn: "7d" })
}


export const verifyAccessToken = (token: string) => {
    return jwt.verify(token, ACCESS_TOKEN_SECRET!)
}

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, REFRESH_TOKEN_SECRET!)
}

// Middleware to verify JWT token from Authorization header
export const verifyJWT = (req: any, res: any, next: any) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new ApiError(401, "Access token required");
        }

        const token = authHeader.split(' ')[1];
        
        if (!token) {
            throw new ApiError(401, "Access token required");
        }

        const decoded = verifyAccessToken(token) as any;
        
        if (!decoded || !decoded.userId) {
            throw new ApiError(401, "Invalid access token");
        }

        // Add user info to request object
        req.user = {
            id: decoded.userId,
            role: decoded.role || 'user'
        };

        next();
    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            throw new ApiError(401, "Access token expired");
        } else if (error.name === 'JsonWebTokenError') {
            throw new ApiError(401, "Invalid access token");
        } else {
            throw error;
        }
    }
};