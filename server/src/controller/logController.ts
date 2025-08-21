import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import prisma from "../lib/prisma";
import { 
    deviceLogCreateSchema, 
    deviceLogsQuerySchema, 
    usageQuerySchema,
    idParamSchema 
} from "../validation/schema";
import { Request } from "express";

// Extend Request interface to include user
interface AuthRequest extends Request {
    user?: {
        id: string;
        role: string;
    };
}

export const createLogEntry = asyncHandler(async (req: AuthRequest, res) => {
    const paramResult = idParamSchema.safeParse(req.params);
    const bodyResult = deviceLogCreateSchema.safeParse(req.body);

    if (!paramResult.success) {
        throw new ApiError(400, "Invalid device ID");
    }

    if (!bodyResult.success) {
        throw new ApiError(400, bodyResult.error.message);
    }

    const { id } = paramResult.data;
    const { event, value, timestamp } = bodyResult.data;
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    // Check if device exists and belongs to user
    const existingDevice = await prisma.device.findFirst({
        where: {
            id,
            ownerId: userId
        }
    });

    if (!existingDevice) {
        throw new ApiError(404, "Device not found");
    }

    const logEntry = await prisma.deviceLog.create({
        data: {
            event,
            value,
            timestamp: timestamp || new Date(),
            deviceId: id
        }
    });

    return res.status(201).json(
        new ApiResponse(201, logEntry, "Log entry created successfully")
    );
});

export const getDeviceLogs = asyncHandler(async (req: AuthRequest, res) => {
    const paramResult = idParamSchema.safeParse(req.params);
    const queryResult = deviceLogsQuerySchema.safeParse(req.query);

    if (!paramResult.success) {
        throw new ApiError(400, "Invalid device ID");
    }

    if (!queryResult.success) {
        throw new ApiError(400, queryResult.error.message);
    }

    const { id } = paramResult.data;
    const { limit } = queryResult.data;
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    // Check if device exists and belongs to user
    const existingDevice = await prisma.device.findFirst({
        where: {
            id,
            ownerId: userId
        }
    });

    if (!existingDevice) {
        throw new ApiError(404, "Device not found");
    }

    const logs = await prisma.deviceLog.findMany({
        where: { deviceId: id },
        orderBy: { timestamp: "desc" },
        take: limit || 10
    });

    return res.status(200).json(
        new ApiResponse(200, { logs }, "Device logs retrieved successfully")
    );
});

export const getDeviceUsage = asyncHandler(async (req: AuthRequest, res) => {
    const paramResult = idParamSchema.safeParse(req.params);
    const queryResult = usageQuerySchema.safeParse(req.query);

    if (!paramResult.success) {
        throw new ApiError(400, "Invalid device ID");
    }

    if (!queryResult.success) {
        throw new ApiError(400, queryResult.error.message);
    }

    const { id } = paramResult.data;
    const { range } = queryResult.data;
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    // Check if device exists and belongs to user
    const existingDevice = await prisma.device.findFirst({
        where: {
            id,
            ownerId: userId
        }
    });

    if (!existingDevice) {
        throw new ApiError(404, "Device not found");
    }

    // Calculate time range
    const now = new Date();
    let startTime: Date;

    if (range.endsWith('h')) {
        const hours = parseInt(range.slice(0, -1));
        startTime = new Date(now.getTime() - (hours * 60 * 60 * 1000));
    } else if (range.endsWith('d')) {
        const days = parseInt(range.slice(0, -1));
        startTime = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
    } else {
        // Default to 24 hours
        startTime = new Date(now.getTime() - (24 * 60 * 60 * 1000));
    }

    // Get logs within the time range
    const logs = await prisma.deviceLog.findMany({
        where: {
            deviceId: id,
            timestamp: {
                gte: startTime,
                lte: now
            },
            value: {
                not: null
            }
        },
        select: {
            value: true,
            timestamp: true
        }
    });

    // Calculate total usage (sum of all values)
    const totalUsage = logs.reduce((sum, log) => sum + (log.value || 0), 0);

    // Format response based on device type
    let responseData: any = {
        device_id: id,
        time_range: range,
        start_time: startTime.toISOString(),
        end_time: now.toISOString()
    };

    // For smart meters, show units consumed
    if (existingDevice.type.toLowerCase().includes('meter')) {
        responseData.total_units_last_24h = totalUsage;
    } else {
        // For other devices, show activity count
        responseData.total_events = logs.length;
        responseData.last_activity = logs[0]?.timestamp || null;
    }

    return res.status(200).json(
        new ApiResponse(200, responseData, "Device usage retrieved successfully")
    );
});
