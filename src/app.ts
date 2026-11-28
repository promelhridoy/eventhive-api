import express, { Application, Request, Response } from "express";
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";

const app: Application = express();

const corsOptions = {
  origin: ["http://localhost:3000"],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended: true}));

app.use("/api/v1/auth", authRoute)

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

app.use(globalErrorHandler);

export default app;