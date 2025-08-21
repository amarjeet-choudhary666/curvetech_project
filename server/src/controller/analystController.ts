import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import prisma from "../lib/prisma";
import { Request } from "express";

// Extend Request interface to include user
interface AuthRequest extends Request {
    user?: {
        id: string;
        role: string;
    };
}

export const getDeviceSummary = asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    // Get device count by status
    const deviceCounts = await prisma.device.groupBy({
        by: ['status'],
        where: { ownerId: userId },
        _count: { status: true }
    });

    // Get device count by type
    const deviceTypes = await prisma.device.groupBy({
        by: ['type'],
        where: { ownerId: userId },
        _count: { type: true }
    });

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivity = await prisma.deviceLog.count({
        where: {
            device: {
                ownerId: userId
            },
            timestamp: {
                gte: sevenDaysAgo
            }
        }
    });

    // Get devices that haven't been active in 24 hours
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    const inactiveDevices = await prisma.device.count({
        where: {
            ownerId: userId,
            OR: [
                { lastActiveAt: null },
                { lastActiveAt: { lt: twentyFourHoursAgo } }
            ]
        }
    });

    const summary = {
        total_devices: deviceCounts.reduce((sum, item) => sum + item._count.status, 0),
        device_status: deviceCounts.reduce((acc, item) => {
            acc[item.status.toLowerCase()] = item._count.status;
            return acc;
        }, {} as Record<string, number>),
        device_types: deviceTypes.reduce((acc, item) => {
            acc[item.type] = item._count.type;
            return acc;
        }, {} as Record<string, number>),
        recent_activity: {
            logs_last_7_days: recentActivity
        },
        inactive_devices: inactiveDevices
    };

    return res.status(200).json(
        new ApiResponse(200, summary, "Device summary retrieved successfully")
    );
});

export const getDeviceHealthReport = asyncHandler(async (req: AuthRequest, res) => {
    const userId = req.user?.id;

    if (!userId) {
        throw new ApiError(401, "Unauthorized");
    }

    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - (60 * 60 * 1000));
    const oneDayAgo = new Date(now.getTime() - (24 * 60 * 60 * 1000));

    // Get devices with their last activity and health status
    const devices = await prisma.device.findMany({
        where: { ownerId: userId },
        include: {
            _count: {
                select: {
                    logs: true
                }
            }
        },
        orderBy: { lastActiveAt: 'desc' }
    });

    const healthReport = devices.map(device => {
        let healthStatus = 'healthy';
        let lastSeen = 'Never';

        if (device.lastActiveAt) {
            const timeDiff = now.getTime() - device.lastActiveAt.getTime();
            const hoursDiff = timeDiff / (1000 * 60 * 60);

            if (hoursDiff <= 1) {
                healthStatus = 'excellent';
                lastSeen = 'Less than 1 hour ago';
            } else if (hoursDiff <= 24) {
                healthStatus = 'good';
                lastSeen = `${Math.floor(hoursDiff)} hours ago`;
            } else if (hoursDiff <= 72) {
                healthStatus = 'warning';
                lastSeen = `${Math.floor(hoursDiff / 24)} days ago`;
            } else {
                healthStatus = 'critical';
                lastSeen = `${Math.floor(hoursDiff / 24)} days ago`;
            }
        }

        return {
            id: device.id,
            name: device.name,
            type: device.type,
            status: device.status,
            health_status: healthStatus,
            last_seen: lastSeen,
            total_logs: device._count.logs,
            created_at: device.createdAt
        };
    });

    return res.status(200).json(
        new ApiResponse(200, { devices: healthReport }, "Device health report retrieved successfully")
    );
});
