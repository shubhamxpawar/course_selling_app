import { Router } from "express";
import { hash, compare } from "bcrypt";
import userModel from "../models/user.model.js";
import { courseModel } from "../models/course.model.js";
import { purchaseModel } from "../models/course.model.js";
import jwt from "jsonwebtoken";
import auth from "../middlewares/auth.middleware.js";

const router = Router()

router.route('/signup').post(async (req, res) => {
    const {email, password, firstName, lastName} = req.body

    //if (!firstName || !lastName || !password || !email) return res.status(400).send("Invalid name, email or password");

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
    const {email, password} = req.body

    const user = await userModel.findOne({email : email})

    if(!user) res.status(404).send({
        message : "user not found!"
    })

    const isValid = await compare(password, user.password)

    if(isValid){
        console.log("Correct password!")

            //token generation part
            const accessToken = jwt.sign({
                userId : user._id,
                email : email
            }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY})
    
            const refreshToken = jwt.sign({
                userId : user._id,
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

router.route('/purchases').get(auth, async (req, res) => {
  const userId = req.user.userId;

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