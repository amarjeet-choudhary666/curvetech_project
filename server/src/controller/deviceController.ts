import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import prisma from "../lib/prisma";
import { 
    deviceCreateSchema, 
    deviceListQuerySchema, 
    deviceUpdateSchema, 
    heartbeatSchema,
    idParamSchema 
} from "../validation/schema";
import { Request } from "express";

interface AuthRequest extends Request {
    user?: {
        id: string;
        role: string;
    };
}

export const registerDevice = asyncHandler(async (req: AuthRequest, res) => {
    const result = deviceCreateSchema.safeParse(req.body);

    if (!result.success) {
        throw new ApiError(400, result.error.message);
    }

    const { name, type, status } = result.data;
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    const device = await prisma.device.create({
        data: {
            name,
            type,
            status,
            ownerId: userId
        },
        include: {
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });

    return res.status(201).json(
        new ApiResponse(201, device, "Device registered successfully")
    );
});

export const listDevices = asyncHandler(async (req: AuthRequest, res) => {
    const result = deviceListQuerySchema.safeParse(req.query);

    if (!result.success) {
        throw new ApiError(400, result.error.message);
    }

    const { page, limit, sort, order, type, status } = result.data;
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    // Since the schema has defaults, these values should never be undefined
    const pageNum = page || 1;
    const limitNum = limit || 10;
    const sortField = sort || "createdAt";
    const orderDir = order || "desc";

    const skip = (pageNum - 1) * limitNum;
    const where: any = { ownerId: userId };

    if (type) {
        where.type = type;
    }

    if (status) {
        where.status = status.toUpperCase();
    }

    const [devices, total] = await Promise.all([
        prisma.device.findMany({
            where,
            skip,
            take: limitNum,
            orderBy: { [sortField]: orderDir },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        }),
        prisma.device.count({ where })
    ]);

    const totalPages = Math.ceil(total / limitNum);

    return res.status(200).json(
        new ApiResponse(200, {
            devices,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages,
                hasNext: pageNum < totalPages,
                hasPrev: pageNum > 1
            }
        }, "Devices retrieved successfully")
    );
});

export const updateDevice = asyncHandler(async (req: AuthRequest, res) => {
    const paramResult = idParamSchema.safeParse(req.params);
    const bodyResult = deviceUpdateSchema.safeParse(req.body);

    if (!paramResult.success) {
        throw new ApiError(400, "Invalid device ID");
    }

    if (!bodyResult.success) {
        throw new ApiError(400, bodyResult.error.message);
    }

    const { id } = paramResult.data;
    const updateData = bodyResult.data;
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

    const updatedDevice = await prisma.device.update({
        where: { id },
        data: updateData,
        include: {
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });

    return res.status(200).json(
        new ApiResponse(200, updatedDevice, "Device updated successfully")
    );
});

export const deleteDevice = asyncHandler(async (req: AuthRequest, res) => {
    const result = idParamSchema.safeParse(req.params);

    if (!result.success) {
        throw new ApiError(400, "Invalid device ID");
    }

    const { id } = result.data;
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

    // Delete device logs first (due to foreign key constraint)
    await prisma.deviceLog.deleteMany({
        where: { deviceId: id }
    });

    // Delete device
    await prisma.device.delete({
        where: { id }
    });

    return res.status(200).json(
        new ApiResponse(200, null, "Device deleted successfully")
    );
});

export const deviceHeartbeat = asyncHandler(async (req: AuthRequest, res) => {
    const paramResult = idParamSchema.safeParse(req.params);
    const bodyResult = heartbeatSchema.safeParse(req.body);

    if (!paramResult.success) {
        throw new ApiError(400, "Invalid device ID");
    }

    if (!bodyResult.success) {
        throw new ApiError(400, bodyResult.error.message);
    }

    const { id } = paramResult.data;
    const { status } = bodyResult.data;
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

    const updatedDevice = await prisma.device.update({
        where: { id },
        data: {
            status,
            lastActiveAt: new Date()
        }
    });

    return res.status(200).json(
        new ApiResponse(200, {
            message: "Device heartbeat recorded",
            last_active_at: updatedDevice.lastActiveAt
        }, "Heartbeat recorded successfully")
    );
});

