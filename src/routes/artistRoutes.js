const express = require("express");
const { createArtist } = require("../controllers/artistController");
const { protect, isAdmin } = require("../middlewares/auth");
const artistRouter = express.Router();
const upload = require("../middlewares/upload");

//Public routes

//Admin routes
artistRouter.post("/", protect, isAdmin, upload.single("image"), createArtist);

module.exports = artistRouter;
