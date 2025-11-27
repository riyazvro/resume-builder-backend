import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import User from "../models/User.js"
import Resume from "../models/Resume.js"

const generateToken=(userId)=>{
    const token=jwt.sign({userId},process.env.JWT_SECRET,{expiresIn:'30d'})
    return token
}
//POST:api/user/register
//controller for user registration
export const registerUser=async(req,res)=>{
    try {
        const {name,email,password}=req.body
        if(!name||!email||!password){
            return res.status(400).json({message:'All fields are required'})
        }
        const user=await User.findOne({email})
        console.log("Register");
        
        if(user){
            return res.status(400).json({message:'User already exists'})
        }
        const hashedPassword=await bcrypt.hash(password,10)
        const newUser=await User.create({name,email,password:hashedPassword})
        const token=generateToken(newUser._id)
        newUser.password=undefined
        return res.status(201).json({message:"User created successfully",token,user:newUser})
    } catch (error) {
        return res.status(400).json({message:error.message})
    }
}
//POST:api/user/login
//controller for user login
export const loginUser=async(req,res)=>{
    try {
        const {email,password}=req.body
        const user=await User.findOne({email})
        console.log("Login");
        
        if(!user){
            return res.status(400).json({message:'Invalid credentials'})
        }
        
        if (!user.comparePassword(password)) {
            return res.status(400).json({message:'Invalid credentials'})
        }
        const token=generateToken(user._id)
        user.password=undefined
        return res.status(200).json({message:"Login Successful",token,user})
    } catch (error) {
        console.log(error.message);
        
        return res.status(400).json({message:error.message})
    }
}
//controller for getting user by it
//GET:/api/users/data
export const getUserdata=async (req,res) => {
    try {
        const userId=req.userId 
        const user=await User.findById(userId)
        
        if (!user) {
            return res.status(404).json({message:'User not found'})
        }
        user.password=undefined
        return res.status(200).json({user})
    } catch (error) {
        return res.status(400).json({message:error.message})
    }
}

//controller for getting user resume
//GET:/api/users/resumes
export const getUserresumes=async(req,res)=>{
    try {
        const userId=req.userId 
        const resumes=await Resume.find({userId})
        return res.status(200).json({resumes})
    } catch (error) {
        return res.status(400).json({message:error.message})
    }
}
