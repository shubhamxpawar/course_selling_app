import { Router } from "express";
import auth from "../middlewares/auth.middleware.js";
import { courseModel } from "../models/course.model.js";
import { purchaseModel } from "../models/course.model.js";

const router = Router()

router.route('/purchase').post(auth, async(req, res) => {
    const userId = req.user.userId
    const courseId = req.body.courseId

    const purchasedCourse = await purchaseModel.find({userId, courseId})

    if(!purchasedCourse) return res.send({
        message : "youve already purchased the course!"
    })

    const newPurchase = await purchaseModel.insertOne({
        userId,
        courseId
    })

    return res.send({
        message : "course sucessfully purchased!",
        course : newPurchase
    })

})

router.route('/preview').get(async(req, res) => {
    const courseId = req.body.courseId

    const course = await courseModel.findOne({_id : courseId})
    if(!course) return res.send("course doesnt exist")

    return res.send({
        message : "course succesfully found!",
        course : course
    })
})

export default router