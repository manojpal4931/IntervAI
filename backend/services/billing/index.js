import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cookieParser from "cookie-parser";
import { connectDB } from "./configs/db.js";
import billingRouter from "./routes/billing.route.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 6005;

app.get("/", (req, res) => {
    res.send("Hello from billing-service");
});

app.use("/", billingRouter);

app.listen(PORT, () => {
    console.log(`billing-Service Started on ${PORT}`);
    connectDB();
});
