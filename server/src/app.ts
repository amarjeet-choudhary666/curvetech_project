import express from 'express';
import cookieParser from 'cookie-parser';

const app = express();

app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({limit: "16kb", extended: true}));
app.use(cookieParser());

// Import routes
import authRouter from "./routes/auth.routes";
import deviceRouter from "./routes/device.routes";
import logRouter from "./routes/log.routes";
import analystRouter from "./routes/analyst.routes";

// Apply routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/devices", deviceRouter);
app.use("/api/v1/devices", logRouter); // Log routes are nested under devices
app.use("/api/v1/analytics", analystRouter);

export {app};