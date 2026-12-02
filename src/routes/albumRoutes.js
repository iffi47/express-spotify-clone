const express = require("express");
const { protect, isAdmin } = require("../middlewares/auth");
const albumRouter = express.Router();
const upload = require("../middlewares/upload");
const {
 createAlbum,
 getAlbums,
 getAlbumById,
 updateAlbum,
 deleteAlbum,
 addSongs,
 removeSongs,
 newReleases,
} = require("../controllers/albumController");

//Public Routes
albumRouter.get("/", getAlbums);
//Private Routes
albumRouter.post(
 "/",
 protect,
 isAdmin,
 upload.single("coverImage"),
 createAlbum,
);


module.exports = albumRouter;