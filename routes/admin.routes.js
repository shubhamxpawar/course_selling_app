import { Router } from "express";
import adminModel from "../models/admin.model.js";
import { courseModel } from "../models/course.model.js"; 
import { hash, compare } from "bcrypt";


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
        return res.status(200).send({
            message : "admin has logged in!"
        })
    } else {
        console.log("incorrect password!")
        return res.status(401).send({
            message : "Incorrect password"
        })
    }
})

router.route('/course')
    .post(async (req, res) => {
        console.log("course route hit")
        console.log(req.body)
        const adminId = req.body.adminId
        const {title, description, imageUrl, price} = req.body

        const createdCourse = await courseModel.create({
            title: title, 
            description: description, 
            imageUrl: imageUrl, 
            price: price, 
            creatorId: adminId
        })

        res.json({
            message: "course created",
            course: createdCourse
        });

    })
    .put(async (req, res) => {
        const { title, ...rest } = req.body;

        const updatedCourse = await courseModel.findOneAndUpdate(
            { title : title },             
            { $set: rest },        
            { upsert: true, new: true }
        );

        res.json({
            message: "course created or updated",
            course: updatedCourse
        })
    })

router.route('/course/all').get(async (req, res) => {
    const allCourses = await courseModel.find({})
    res.json(allCourses)
})


export default router