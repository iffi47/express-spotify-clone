const express = require("express");
const {
 createPlaylist,
 getPlaylist,
 getPlaylistById,
 getUserPlaylist,
 deletePlaylist,
 updatePlaylist,
 addSongsToPlaylist,
 removeSongsToPlaylist,
 addColaborator,
 removeColaborator,
 getFeaturedPlaylists,
} = require("../controllers/playlistController");
const { protect, isAdmin } = require("../middlewares/auth");
const playlistRouter = express.Router();
const upload = require("../middlewares/upload");
//cofigure multer to handle multiple file types
const songUpload = upload.fields([
 { name: "audio", maxCount: 1 },
 { name: "cover", maxCount: 1 },
]);

//Public Routes
playlistRouter.get("/", getPlaylist);
playlistRouter.get("/featured", getFeaturedPlaylists);
playlistRouter.get("/:id", getPlaylistById);

//Private Routes
playlistRouter.post("/", protect, upload.single("coverImage"), createPlaylist);
playlistRouter.get("/user/me", protect, getUserPlaylist);
playlistRouter.put("/:id", protect, upload.single("coverImage"), updatePlaylist);
playlistRouter.delete("/:id", protect, deletePlaylist);
playlistRouter.put("/:id/add-songs", protect, addSongsToPlaylist);
playlistRouter.put("/:id/remove-songs/:songId", protect, removeSongsToPlaylist);
playlistRouter.put("/:id/add-colaborator", protect, addColaborator);
playlistRouter.put("/:id/remove-colaborator", protect, removeColaborator);

module.exports = playlistRouter;
