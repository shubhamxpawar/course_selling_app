import express from "express";

const app = express()
let port = 3001

//middleware
app.use(express.json())

//routes
app.get("/", (req,res) => {
    res.send("youre on home route")
})
app.listen(port, () => {
    console.log(`Server is running succesfully on port http://localhost:${port}`)
})