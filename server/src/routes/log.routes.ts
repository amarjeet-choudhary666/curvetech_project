import { Router } from "express";
import { 
    createLogEntry, 
    getDeviceLogs, 
    getDeviceUsage 
} from "../controller/logController";
import { verifyJWT } from "../utils/jwt";

const router = Router();

// Apply JWT verification middleware to all log routes
router.use(verifyJWT);

// Log and analytics routes
router.route("/:id/logs")
    .post(createLogEntry)    // POST /devices/:id/logs - Create log entry
    .get(getDeviceLogs);     // GET /devices/:id/logs - Get device logs

router.route("/:id/usage")
    .get(getDeviceUsage);    // GET /devices/:id/usage - Get device usage analytics

export default router;
