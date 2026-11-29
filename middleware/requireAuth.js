import jwt from 'jsonwebtoken';

export const requireAuth = (req,res,next)=>{
    console.log("require auth is getting executed:  ", req.cookies?.token);
    const token = req.cookies?.token;

    if(!token){
        return res.status(401).json({message: 'Unauthorized: No token provided'});
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next(); 
    } catch (error) {
        res.clearCookie('token');
        return res.status(401).json({message: 'Unauthorized: Invalid Token'})
    }

}