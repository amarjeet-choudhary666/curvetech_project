import { app } from "./app";
import dotenv from "dotenv";
import { getPgVersion } from "./db";

dotenv.config();


getPgVersion()
.then(() => {
    app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
})
.catch((err) => {
    console.log("failed to connect server with the database", err);
})