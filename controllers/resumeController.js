//controller for creating new resume
import imagekit from "../configs/imageKit.js"
import Resume from "../models/Resume.js"
import fs from "fs"

//POST:/api/resumes/create
export const createResume = async (req, res) => {
    try {
        const userId = req.userId
        console.log(userId);

        const { title } = req.body
        const newResume = await Resume.create({ userId, title })
        console.log(newResume);

        return res.status(201).json({ message: "Resume created successfully", resume: newResume })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}


//controller for deleting a resume
//DELETE:/api/resumes/delete
export const deleteResume = async (req, res) => {
    console.log('Deleting');

    try {
        const userId = req.userId
        const resumeId = req.params.resumeId
        console.log(resumeId);

        await Resume.findOneAndDelete({ userId, _id: resumeId })
        return res.status(200).json({ message: "Resume deleted successfully" })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }

}

//get user resume by id
//GET:/api/resumes/get
export const getResumeById = async (req, res) => {
    try {
        const userId = req.userId
        const { resumeId } = req.params
        const resume = await Resume.findOne({ userId, _id: resumeId })
        if (!resume) {
            return res.status(404).json({ message: "Resume not found" })
        }
        resume.__v = undefined
        resume.createdAt = undefined
        resume.updatedAt = undefined
        return res.status(200).json({ message: "Resume fetched successfully", resume })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

//get resume by public id
//GET:/api/resumes/public
export const getPublicResumeById = async (req, res) => {
    try {
        const { resumeId } = req.params
        const resume = await Resume.findOne({ public: true, _id: resumeId })
        if (!resume) {
            return res.status(404).json({ message: 'Resume not found' })
        }
        resume.__v = undefined
        resume.createdAt = undefined
        resume.updatedAt = undefined
        return res.status(200).json({ message: 'Resume fetched successfully', resume })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}

//controller for updating resume
//PUT:/api/resumes/update
export const updateResume = async (req, res) => {
    try {
        const userId = req.userId
        const { resumeId, resumeData, removeBackGround } = req.body
        const image = req.file
        // console.log(resumeData)

        let resumeDataCopy;
        if (typeof resumeData === 'string') {
            resumeDataCopy = JSON.parse(resumeData)
        } else {
            resumeDataCopy = structuredClone(resumeData)
        }
        if (image) {
            const imageBufferData = fs.createReadStream(image.path)
            const response = await imagekit.files.upload({
                file: imageBufferData,
                fileName: 'resume.png',
                folder: 'user-resumes',
                transformation: {
                    pre: 'h-300,w-300,fo-face,z-0.75' + (removeBackGround ? ',e-bgremove' : '')

                }
            });
            resumeDataCopy.personal_info.image = response.url

        }
        const resume = await Resume.findByIdAndUpdate({ userId, _id: resumeId }, resumeDataCopy, { new: true })
        return res.status(200).json({ message: 'Resume updated successfully', resume })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}