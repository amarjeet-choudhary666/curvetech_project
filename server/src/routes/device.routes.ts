import { Router } from "express";
import { 
    registerDevice, 
    listDevices, 
    updateDevice, 
    deleteDevice, 
    deviceHeartbeat 
} from "../controller/deviceController";
import { verifyJWT } from "../utils/jwt";

const router = Router();

// Apply JWT verification middleware to all device routes
router.use(verifyJWT);

// Device management routes
router.route("/")
    .post(registerDevice)    // POST /devices - Register new device
    .get(listDevices);       // GET /devices - List devices

router.route("/:id")
    .patch(updateDevice)     // PATCH /devices/:id - Update device
    .delete(deleteDevice);   // DELETE /devices/:id - Delete device

router.route("/:id/heartbeat")
    .post(deviceHeartbeat);  // POST /devices/:id/heartbeat - Device heartbeat

export default router;
