import mongoose from "mongoose";
const connectDb=async () => {
    try {
        mongoose.connection.on('connected',()=>{
            console.log('Connected to MongoDB')
        })
        let mongoUri='mongodb://localhost'|| process.env.MONGODB_URI
        let project='resume-builder'
        if (!mongoUri) {
            throw new Error("MONGODB_URI is not defined in environment variables");
        }
        if(mongoUri.endsWith('/')){
            mongoUri=mongoUri.slice(0,-1)
        }
        await mongoose.connect(`${mongoUri}/${project}`)
        
     } catch (error) {
        console.error(error.message);
        
        
    }
}
export default connectDb;