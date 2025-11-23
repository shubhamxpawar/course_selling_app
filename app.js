import express from "express";
import cors from "cors"
import cookieParser from "cookie-parser";
const app = express();

//basic congfigs (middleware)
app.use(express.json())
app.use(express.urlencoded({extended : true}))
app.use(cookieParser());

//cors config
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

//route imports
import userRouter from "./routes/user.routes.js"
import adminRouter from "./routes/admin.routes.js"
import courseRouter from "./routes/course.routes.js"

//actual routes
app.use("/api/v1/user", userRouter)
app.use("/api/v1/admin", adminRouter)
app.use("/api/v1/course", courseRouter)


app.get('/', (req, res) => {
    res.send("Welcome to my server")
})

export default app