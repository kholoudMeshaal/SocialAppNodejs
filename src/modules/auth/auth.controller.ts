import { Router } from "express";
import AS from "./auth.service.js"



const authRouter = Router();

authRouter.post("/signup" , AS.signUp)

export default authRouter