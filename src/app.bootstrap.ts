import { PORT } from "./config/config.service.js";
import express from "express";
import { connectionDB } from "./DB/connection.js";
import { connectionRedis } from "./DB/connection.redis.js";

import type { NextFunction, Request, Response } from "express";
import userRouter from "./modules/user/user.controller.js";



const app = express();
const port = PORT;

const bootstrap = async () => {


  app.use(express.json());
  app.get("/", (req, res) => {
    res.status(200).json({ message: "welcome to my app" });
  });

  await connectionDB();
 await connectionRedis();


app.use("/user", userRouter);


  app.use("{/*demo}", (req, res) => {
 throw new Error(`Url: ${req.originalUrl} with method: ${req.method} not found ` , {cause: 404});
  });


app.use((err: Error & { cause?: unknown; details?: unknown }, _req: Request, res: Response, _next: NextFunction) => {
  console.log(err);
  const status = typeof err.cause === "number" ? err.cause : 500;
  res.status(status).json({ error: err.message, details: err.details, stack: err.stack

   });

});

  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};


export default bootstrap;