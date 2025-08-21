import { Router } from "express";
import { 
    getDeviceSummary, 
    getDeviceHealthReport 
} from "../controller/analystController";
import { verifyJWT } from "../utils/jwt";

const router = Router();

// Apply JWT verification middleware to all analyst routes
router.use(verifyJWT);

// Analytics and reporting routes
router.route("/summary")
    .get(getDeviceSummary);  // GET /analytics/summary - Get device summary

router.route("/health")
    .get(getDeviceHealthReport); // GET /analytics/health - Get device health report

export default router;
