import express from "express"
import { getUserdata, getUserresumes, loginUser, registerUser } from "../controllers/userController.js"
import protect from "../middlewares/authMiddleware.js"

const userRouter=express.Router()

userRouter.post('/register',registerUser)
userRouter.post('/login',loginUser)
userRouter.get('/data',protect,getUserdata)
userRouter.get('/resumes',protect,getUserresumes)

export default userRouter