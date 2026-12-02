const express = require("express");
const {
 createArtist,
 getArtists,
 getArtistById,
 updateArtist,
 deleteArtist,
 getTopTenArtists,
 getTopSongsOfArtist,
} = require("../controllers/artistController");
const { protect, isAdmin } = require("../middlewares/auth");
const artistRouter = express.Router();
const upload = require("../middlewares/upload");

//Public routes
artistRouter.get("/", getArtists);
artistRouter.get("/top", getTopTenArtists);
artistRouter.get("/:id/top-songs", getTopSongsOfArtist);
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
artistRouter.delete("/:id", protect, isAdmin, deleteArtist);


module.exports = artistRouter;
