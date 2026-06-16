import cors from "cors";
import express from "express";
import { adminRouter } from "./routes/admin";
import { authRouter } from "./routes/auth";
import { contactRouter } from "./routes/contact";
import { postsRouter } from "./routes/posts";
import { reportsRouter } from "./routes/reports";
import { usersRouter } from "./routes/users";
import { HttpError } from "./utils/httpError";

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/posts", postsRouter);
app.use("/api/posts", contactRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/admin", adminRouter);

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "服务暂时不可用";
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  response.status(statusCode).json({ message });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`);
  });
}

export { app };
