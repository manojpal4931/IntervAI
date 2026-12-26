
import dotenv from "dotenv";

dotenv.config();

import express from "express";
import { connectDB } from "./config/db.js";
import interviewRouter from "./routes/interview.route.js";



const app = express();

app.use(express.json());

const PORT = process.env.PORT || 6003;

app.get("/", (req, res) => {
    res.send("Hello From Interview Services");
});

app.use("/",interviewRouter)


app.listen(PORT, () => {
    console.log(`Interview-Service Started on ${PORT}`);
     connectDB()
});

