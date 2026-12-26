import express from "express"



import Resume from "../models/resume.model.js"

import { getResume, uploadResume } from "../controllers/resume.controllers.js"
 import {upload} from "../middleware/multer.js"

const resumeRouter = express.Router()

resumeRouter.post("/upload", upload.single("resume"), uploadResume)

resumeRouter.get("/get-resume", getResume)

export default resumeRouter;