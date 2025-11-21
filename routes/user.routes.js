import { Router } from "express";
import userModel from "../models/user.model.js";
import { courseModel } from "../models/course.model.js";
import { purchaseModel } from "../models/course.model.js";

const router = Router()

router.route('/signup').post(async (req, res) => {
    const {email, password, firstName, lastName} = req.body

    if (!firstName || !lastName || !password || !email) return res.status(400).send("Invalid name, email or password");

    const user = await userModel.findOne({email : email});
    if(user){
        console.log("Duplicate user signup attempt for:", firstName, " ", lastName);
        return res.status(403).send("user already exists")
    }

    const hashedPassword = await hash(password, 10)
    
    userModel.insertOne({
        email : email,
        password : hashedPassword,
        firstName : firstName,
        lastName : lastName
    })

    res.json({
        message : "user created succesfully!"
    })    
})

router.route('/login').post(async (req, res) => {
    const {email, plainPassword} = req.body

    const user = await userModel.findOne({email : email})

    if(!user) res.status(400).send({
        message : "user not found!"
    })

    const isValid = await compare(plainPassword, password)

    if(isValid){
        console.log("Correct password!")
        res.status(200).send({
            message : "user has logged in!"
        })
    } else {
        console.log("incorrect password!")
        res.status(401).send({
            message : "Incorrect password"
        })
    }    
})

router.route('/purchases').get(async (req, res) => {
  const userId = req.userId;

  const purchasedCourses = await purchaseModel.find({ userId });

  const coursesArr = await Promise.all(
    purchasedCourses.map(async (p) => {
      const course = await courseModel.findById(p.courseId);
      return course;
    })
  );

  res.json(coursesArr);
});

export default router