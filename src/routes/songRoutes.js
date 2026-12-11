const express = require("express");
const {
 createSong,
 getSongById,
 getSongs,
 updateSong,
 deleteSong,
 getTopSongs,
 getNewReleasedSongs,
} = require("../controllers/songController");
const { protect, isAdmin } = require("../middlewares/auth");
const songRouter = express.Router();
const upload = require("../middlewares/upload");
//cofigure multer to handle multiple file types
const songUpload = upload.fields([
 { name: "audio", maxCount: 1 },
 { name: "cover", maxCount: 1 },
]);

//Public routes
songRouter.get("/", getSongs);
songRouter.get("/new-releases", getNewReleasedSongs);
songRouter.get("/top", getTopSongs);
songRouter.get("/:id", getSongById);
//Admin routes
songRouter.post("/", protect, isAdmin, songUpload, createSong);
songRouter.put("/:id", protect, isAdmin, songUpload, updateSong);
songRouter.delete("/:id", protect, isAdmin, deleteSong);

module.exports = songRouter;
