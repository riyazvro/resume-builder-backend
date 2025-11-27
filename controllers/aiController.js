//controller for rnhancing the professional summary
//POST:/api/ai/enhance-pro-sum
 
import ai from "../configs/ai.js"
import Resume from "../models/Resume.js"

export const enhanceProfessionalSummary = async (req, res) => {
    try {
        console.log('Generating');
        
        const { userContent } = req.body
        // console.log(userContent);
        
        if (!userContent) {
            return res.status(400).json({ message: "Missing required fields" })

        }
        const responce = await ai.chat.completions.create({
            model: process.env.GEMINI_MODEL,
            messages: [
                { role: "system", content: "You are an expert in resume writing Your task is to enhance the professional summary of a resume. Thesummary should be 1-2 sentences also highlighting key skills,experience, and career objectives. Make it compelling and ATS-friendly. and only return text no options or anything else." },
                { role: 'user', content: userContent }

            ]
        })
        const enhancedContent = responce.choices[0].message.content
        console.log(enhancedContent);
        
        return res.status(200).json({ message: "Successfully enhanced", enhancedContent })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }
}
//controller for rnhancing the job description
//POST:/api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body
        if (!userContent) {
            return res.status(400).json({ message: "Missing required fields" })

        }
        const responce = await ai.chat.completions.create({
            model: process.env.GEMINI_MODEL,
            messages: [
                { role: "system", content: "You are an expert in resume writing. Your task is toenhance the job description of a resume. The job description should be only in 1-2 sentence also highlighting key responsibilities and achievements. Use action verbs and quantifiable results where possible. Make it ATS-friendly. and only return text no options or anything else." },
                { role: 'user', content: userContent }
            ]
        })
        const enhancedContent = responce.choices[0].message.content
        return res.status(200).json({ message: "Successfully enhanced", enhancedContent })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }

}

//controller for ulpoading a resume to database
//POST:/api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body
        const userId = req.userId
        if (!resumeText) {
            return res.status(400).json({ message: "Missing required fields" })
        }
        const systemPrompt = "You are an expert AI Agent to extract data from resume. "
        const userPrompt = `extract data from this resume: ${resumeText}
        Provide data in the following JSON format with no additional text before or after:
        {
            professional_summary:{type:String,default:''},
        skills: [{ type: String }],
        personal_info: {
            image: { type: String, default: '' },
            full_name: { type: String, default: '' },
            profession: { type: String, default: '' },
            email: { type: String, default: '' },
            phone: { type: String, default: '' },
            location: { type: String, default: '' },
            linkedin: { type: String, default: '' },
            website: { type: String, default: '' }
        },
        experience: [
            {
                company: { type: String, default: '' },
                position: { type: String, default: '' },
                start_date: { type: String, default: '' },
                end_date: { type: String, default: '' },
                description: { type: String, default: '' },
                is_current: { type: Boolean, default: false }
            }
        ],
        projects: [
            {
                name: { type: String, default: '' },
                type: { type: String, default: '' },
                description: { type: String, default: '' },
            }
        ],
        education: [
            {
                institution: { type: String, default: '' },
                degree: { type: String, default: '' },
                field: { type: String, default: '' },
                graduation_date: { type: String, default: '' },
                gpa: { type: String, default: '' }
            }
        ],
    }
        `
        const responce = await ai.chat.completions.create({
            model: process.env.GEMINI_MODEL,
            messages: [
                { role: "system", content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            response_format:{type:'json_object'}
        })
        const extractedData = responce.choices[0].message.content
        const parsedData=JSON.parse(extractedData)
        const newResume=await Resume.create({userId,title,...parsedData})
        // console.log(parsedData);
        console.log(newResume);
        
        return res.status(200).json({ message: "Successfully uploaded", resumeId:newResume._id,parsedData })
    } catch (error) {
        return res.status(400).json({ message: error.message })
    }

}
