import jwt from "jsonwebtoken";

export default function(req, res, next){
    const accessToken = req.cookies?.accessToken
    const refreshToken = req.cookies?.refreshToken

    try {
        // access token not present, redirect
        if (!accessToken || !refreshToken) return res.redirect("/")

        const user = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET)

        console.log("User verified using jWT!")
        console.log("for user : ", user.email)
        req.user = user

        return next()
 
    } catch (error) {
        if(error.name !== "TokenExpiredError")        
            return res.send({
                message : "access token failed!",
                error : error
            })
    }

    console.log("access token expired!")

    try {
        const decodedRt = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET)
        const user = decodedRt
        const newAccessToken = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: process.env.ACCESS_TOKEN_EXPIRY})

        res.cookie("accessToken", newAccessToken, {
            httpOnly: true,
            secure: true
        });

        console.log("access token expired, User verified and new access token generated using jWT!")
        console.log("for user : ", user.email)

        req.user = user
        return next()
        
    } catch (error) {
        return res.send({
            message : "session expired, please login again",
            error : error
        })
    }

}