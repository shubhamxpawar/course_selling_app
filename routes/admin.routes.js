import { Router } from "express";
import adminModel from "../models/admin.model.js";
import { courseModel } from "../models/course.model.js";
import { purchaseModel } from "../models/course.model.js"; 
import { hash, compare } from "bcrypt";
import jwt from "jsonwebtoken";
import auth from "../middlewares/auth.middleware.js";

const router = Router()

router.route('/signup').post(async (req, res) => {
    const {email, password, firstName, lastName} = req.body

    //if (!firstName || !lastName || !password || !email) return res.status(400).send("Invalid name, email or password");

    const admin = await adminModel.findOne({email : email});
    if(admin){
        console.log("Duplicate admin signup attempt for:", firstName, " ", lastName);
        return res.status(403).send("admin already exists")
    }

    const hashedPassword = await hash(password, 10)
    
    adminModel.create({
        email : email,
        password : hashedPassword,
        firstName : firstName,
        lastName : lastName
    })

    return res.json({
        message : "admin created succesfully!"
    })
})

router.route('/login').post(async (req, res) => {
    const {email, password} = req.body

    const admin = await adminModel.findOne({email : email})

    if(!admin) return res.status(400).send({
        message : "admin not found!"
    })

    const isValid = await compare(password, admin.password)

    if(isValid){
        console.log("Correct password!")

        //token generation part
        const accessToken = jwt.sign({
            userId : admin._id,
            email : email
        }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY})

        const refreshToken = jwt.sign({
            userId : admin._id,
            email : email
        }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY})

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: true
        });

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: true
        });

        return res.status(200).send({
            message : "admin has logged in!",
            admin
        })
    } else {
        console.log("incorrect password!")
        return res.status(401).send({
            message : "Incorrect password"
        })
    }
})

 //create or update courses

router.route('/course') 
    .post(auth, async (req, res) => {
        console.log("course route hit")
        console.log(req.body)
        //const adminId = req.body.adminId
        const {title, description, imageUrl, price} = req.body

        const createdCourse = await courseModel.create({
            title: title, 
            description: description, 
            imageUrl: imageUrl, 
            price: price, 
            creatorId: req.user.userId
        })

        res.json({
            message: "course created",
            course: createdCourse
        });

    })
    .put(auth, async (req, res) => {
        const { title, description, imageUrl, price, courseId } = req.body;
        const adminId = req.user.userId

        const updatedCourse = await courseModel.findOneAndUpdate(
            { 
                _id : courseId, 
                creatorId : adminId 
            },             
            { 
                title,
                description,
                imageUrl,
                price
            },        
            { upsert: true, new: true }
        )

        if (!updatedCourse) return res.status(404).send("course not found")

        res.json({
            message: "course updated",
            course: updatedCourse
        })
    })
    .delete(auth, async (req, res) => {

        const adminId = req.user.userId
        const courseId = req.body.courseId

        const course = await courseModel.findById({_id : courseId}).lean()
        if (!course) return res.status(404).send("course not found")
        if(course.creatorId !== adminId) return res.status(403).send("youre unauthorised")
        
        const deletedCourse = await courseModel.findByIdAndDelete({_id : courseId})

        const entries = await purchaseModel.find({ courseId })
        const userIds = entries.map(e => e.userId);
        
        const deletedPurchasedCourses = await purchaseModel.deleteMany({courseId})

        if(entries.length === deletedPurchasedCourses.deletedCount){
            return res.send({
                message : "course sucessfully deleted",
                course : deletedCourse,
                users_with_course : userIds
            })
        } else {
            console.log(entries)
            console.log(deletedPurchasedCourses)
            return res.send("there was some error deleting the course")
        }
    })

//view all courses created by the admin

router.route('/course/all').get(auth, async (req, res) => {  
    const userId = req.user.userId
    const allCourses = await courseModel.find({creatorId : userId}).lean()
    console.log("all course for user - ", user.email)
    console.table(allCourses)
    return res.json(allCourses)
})


export default router