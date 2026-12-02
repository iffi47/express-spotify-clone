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
albumRouter.get("/songs/new", newReleases);
albumRouter.get("/:id", getAlbumById);
//Private Routes
//Create Album
albumRouter.post(
 "/",
 protect,
 isAdmin,
 upload.single("coverImage"),
 createAlbum,
);
//Update Album
albumRouter.put(
 "/:id",
 protect,
 isAdmin,
 upload.single("coverImage"),
 updateAlbum,
);
//Delete Album
albumRouter.delete(
 "/:id",
 protect,
 isAdmin,
 deleteAlbum,
);
//Add songs
albumRouter.put("/:id/add-songs", protect, isAdmin, addSongs)
//Delete Song
albumRouter.put("/:id/remove-songs/:songId", protect, isAdmin, removeSongs)

module.exports = albumRouter;