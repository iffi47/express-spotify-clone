const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { StatusCodes } = require("http-status-codes");


//Authrozied User
const protect = asyncHandler(async (req, res, next) => {
 const authorization = req.headers.authorization;
 if (!authorization || !authorization.startsWith("Bearer ")) {
  res.status(StatusCodes.UNAUTHORIZED);
  throw new Error("A Bearer token is required in the Authorization header.");
 }

 try {
  const token = authorization.slice("Bearer ".length).trim();
  if (!token) {
   res.status(StatusCodes.UNAUTHORIZED);
   throw new Error("A Bearer token is required in the Authorization header.");
  }
  const decoded = jwt.verify(token, process.env.JWT);
  //Set req.user to the user found in the token
  req.user = await User.findById(decoded.id).select("-password");
  next();
 } catch (error) {
  console.log(error);
  res.status(StatusCodes.UNAUTHORIZED);
  throw new Error("Not Authorized user!");
 }
});

// middleware to check if user is admin or not.
const isAdmin = asyncHandler(async (req, res, next) =>{
  if(req.user && req.user.isAdmin){
    next()
  }else{
    res.status(StatusCodes.FORBIDDEN)
    throw new Error("User is not authorized for admin tasks!")
  }
})

module.exports = {
 protect,
 isAdmin,
};