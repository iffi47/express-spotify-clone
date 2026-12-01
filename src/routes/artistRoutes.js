const express = require("express");
const {
 createArtist,
 getArtists,
 getArtistById,
 updateArtist,
} = require("../controllers/artistController");
const { protect, isAdmin } = require("../middlewares/auth");
const artistRouter = express.Router();
const upload = require("../middlewares/upload");

//Public routes
artistRouter.get("/", getArtists);
artistRouter.get("/:id", getArtistById);
//Admin routes
artistRouter.post("/", protect, isAdmin, upload.single("image"), createArtist);
artistRouter.put(
 "/:id",
 protect,
 isAdmin,
 upload.single("image"),
 updateArtist,
);



module.exports = artistRouter;
