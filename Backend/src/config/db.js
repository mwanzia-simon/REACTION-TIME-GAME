import mongoose from "mongoose"

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Connected to mongodb succesifully!")   
    } catch (error) {
       console.log(`Error occured while connecting to mongodb: ${error}`)
       process.exit(1) 
    }
}