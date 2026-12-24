const express = require('express');
const {
 registerUser,
 loginUser,
 getUserProfile,
 updateUserProfile,
 toggleLikeSongs,
 toggleFollowArtist,
 toggleFollowPlaylist,
} = require("../controllers/userController");
const { protect } = require("../middlewares/auth");
const userRouter = express.Router();
const upload = require("../middlewares/upload");


//Public Routes
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
//Private Routes
userRouter.get("/profile", protect, getUserProfile);
userRouter.put(
 "/profile",
 protect,
 upload.single("profilePicture"),
 updateUserProfile,
);
userRouter.put("/like-songs/:songId", protect, toggleLikeSongs);
userRouter.put("/follow-artist/:artistId", protect, toggleFollowArtist);
userRouter.put("/follow-playlist/:id", protect, toggleFollowPlaylist);

module.exports= userRouter