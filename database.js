import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Connected to DB:", mongoose.connection.name);
        console.log("✅ MongoDB connected!")
    } catch (error) {
        console.error("❌ Mongo connection error : ", error)
    }
}

export default connectDB