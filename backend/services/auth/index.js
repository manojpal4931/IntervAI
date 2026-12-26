import cookieParser from "cookie-parser";
import express from "express";
import dotenv from "dotenv";
import dns from "dns";

import { connectDB } from "./config/db.js";
import authRouter from "./routes/auth.route.js";

dotenv.config();

dns.setServers([
    "1.1.1.1",
    "8.8.8.8"
]);

const app = express();

app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 6001;

app.get("/", (req, res) => {
    res.send("Hello From Auth Services");
});

app.use("/", authRouter);

app.listen(PORT, () => {
    console.log(`auth Service Started on ${PORT}`);
    connectDB();
});



// import cookieParser from "cookie-parser";

// import express from "express";

// import dotenv from "dotenv";

// import { connectDB } from "./config/db.js";

// import authRouter from "./routes/auth.route.js";

// import { GoogleAuth } from "./controllers/auth.controller.js";

// dotenv.config();

// import dns from "dns"

// dns.setServers([

//     '1.1.1.1',

//     '8.8.8.8'

// ])

// const app = express();

// app.use(express.json())

// app.use(cookieParser())

// const PORT = process.env.PORT || 6001;

// app.get("/", (req, res) => {

//     res.send("Hello From Auth Services");

// });

// app.use("/",authRouter)

// app.listen(PORT, () => {

//     console.log(`auth Service Started on ${PORT}`);

//     connectDB();

// });