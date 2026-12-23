const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Song = require("../models/Song");
const Artist = require("../models/Artist");
const Playlist = require("../models/Playlist");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const {
 uploadToCloudinary,
 uploadLargeAudioToCloudinary,
} = require("../utils/cloudinaryUpload");

//@desc - Create new Playlist
//@route - POST /api/playlist
//@access - Private/ only admin can create album
const createPlaylist = asyncHandler(async (req, res) => {
 if (!req.body) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Request body is required!");
 }
 const { name, description, isPublic } = req.body;
 //Validations
 if (!name || !description) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Please provide correct data!");
 }
 if (name.length < 3 || name.length > 50) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error(
   "Playlist name should be in between 3 to 50 characters long!",
  );
 }
 if (description.length < 10 || description.length > 100) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error(
   "Description length should be in between 10 to 100 characters long!",
  );
 }
 const existingPlaylist = await Playlist.findOne({
  name,
  creator: req.user._id,
 });
 if (existingPlaylist) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("This playlist already existed!");
 }
 //If user have uploaded a picture!
 let imageUrl = "";
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/playlist");
  imageUrl = result.secure_url;
 }
 //Create new Playlist
 const playlist = await Playlist.create({
  name,
  description,
  isPublic,
  coverImage: imageUrl,
  creator: req.user._id,
 });
 res.status(StatusCodes.CREATED).json({
  playlist,
  message: "Playlist created!",
 });
});

//@desc - Get all Playlists
//@route - GET /api/playlist?genre=Rock&search=pink&page=1&limit=10
//@access - Public
const getPlaylist = asyncHandler(async (req, res) => {
 const { search, page = 1, limit = 10 } = req.query;
 const conditions = [{ isPublic: true }];
 if (search !== undefined && typeof search !== "string") {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Search must be a string.");
 }
 if (search?.trim()) {
  const searchTerm = search.trim();
  conditions.push({
   $or: [
    { name: { $regex: searchTerm, $options: "i" } },
    { description: { $regex: searchTerm, $options: "i" } },
   ],
  });
 }
 const filter = conditions.length ? { $and: conditions } : {};
 //Count total playlists with filter
 const count = await Playlist.countDocuments(filter);
 //Pagination
 const skip = (parseInt(page) - 1) * parseInt(limit);
 //Get Playlists
 const playlists = await Playlist.find(filter)
  .sort({ followers: -1 })
  .limit(+limit)
  .skip(skip)
  .populate("creator", "name profilePicture")
  .populate("collaborators", "name profilePicture");
 res.status(StatusCodes.OK).json({
  playlists,
  page: +page,
  pages: Math.ceil(count / parseInt(limit)),
  totalPlaylist: count,
 });
});

//@desc - Get user playlist
//@route - GET /api/playlist/user/me
//@access - Private
const getUserPlaylist = asyncHandler(async (req, res) => {
 const playlists = await Playlist.find({
  $or: [{ creator: req.user._id }, { collaborators: req.user._id }],
 })
  .sort({ createdAt: -1 })
  .populate("creator", "name profilePicture");
 res.status(StatusCodes.OK).json({
  playlists,
 });
});

//@desc - Get Playlist by ID
//@route - GET /api/playlist/:id;

//@access - Public
const getPlaylistById = asyncHandler(async (req, res) => {
 const playlist = await Playlist.findById(req.params.id)
  .populate("creator", "name profilePicture")
  .populate("collaborators", "name profilePicture");
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //check if playlists is private and current user is not the creator or collaborator
 if (
  !playlist.isPublic &&
  !(
   req.user &&
   (playlist.creator.equals(req.user._id) ||
    playlist.collaborators.some((collab) => collab, equals(req.user._id)))
  )
 ) {
  res.status(StatusCodes.FORBIDDEN);
  throw new Error("This playlist is private");
 }
 res.status(StatusCodes.OK).json({ playlist });
});

//@desc - Update Playlist
//@route - PUT /api/playlist/:id
//@access - Private
const updatePlaylist = asyncHandler(async (req, res) => {
 const id = req.params.id;
 if (!req.body) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Request body is required!");
 }
 const { name, description, isPublic } = req.body;
 const playlist = await Playlist.findById(id);
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //Check if current user is creator or collaborator
 if (
  !playlist.creator.equals(req.user.id) &&
  !playlist.collaborators.some((collab) => collab.equals(req.user._id))
 ) {
  res.status(StatusCodes.FORBIDDEN);
  throw new Error("Not authorized to update the playlist!");
 }
 if (name !== undefined) playlist.name = name;
 if (description !== undefined) playlist.description = description;
 //Only creator can change privacy settings
 if (playlist.creator.equals(req.user._id)) {
  if (isPublic !== undefined) playlist.isPublic = isPublic;
 }
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/playlist");
  playlist.coverImage = result.secure_url;
 }
 await playlist.save();
 res.status(StatusCodes.OK).json(playlist);
});

//@desc - Delete Album
//@route - DELETE /api/playlist/:id
//@access - Private
const deletePlaylist = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const playlist = await Playlist.findById(id);
 if (playlist) {
  if (!playlist.creator.equals(req.user._id)) {
   res.status(StatusCodes.FORBIDDEN);
   throw new Error("Not Authorized to delete the data!");
  }
  await Playlist.deleteOne();
  res.status(StatusCodes.OK).json({ message: "Playlist deleted this time!" });
 } else {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
});

//@desc - Add Songs to playlist
//@route - PUT /api/playlist/:id/add-songs
//@access - Private
const addSongsToPlaylist = asyncHandler(async (req, res) => {
 const { songIds } = req.body;
 if (!songIds || !Array.isArray(songIds)) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Song ID's are required!");
 }
 //find the playlist
 const playlist = await Playlist.findById(req.params.id);
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //Check if current user is creator or collaborator
 if (
  !playlist.creator.equals(req.user._id) &&
  !playlist.collaborators.some((collab) => collab.equals(req.user._id))
 ) {
  res.status(StatusCodes.FORBIDDEN);
  throw new Error("Not Authorized to modify this playlist");
 }

 //add songs to playlist
 for (const songId of songIds) {
  //check if song exists
  const song = await Song.findById(songId);

  if (!song) {
   continue; //Skip if song doesn't exist
  }

  //Check if song already in a playlist
  if (playlist.songs.includes(songId)) {
   continue; //Skip if song is already in the playlist
  }
  //Add song to playlist
  playlist.songs.push(songId);
 }
 await playlist.save();

 res.status(StatusCodes.OK).json(playlist);
});

//@desc - Remove Songs to playlist
//@route - PUT /api/playlist/:id/remove-songs/:songId
//@access - Private
const removeSongsToPlaylist = asyncHandler(async (req, res) => {
 //find the playlist
 const playlist = await Playlist.findById(req.params.id);
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //Check if current user is creator or collaborator
 if (
  !playlist.creator.equals(req.user._id) &&
  !playlist.collaborators.some((collab) => collab.equals(req.user._id))
 ) {
  res.status(StatusCodes.FORBIDDEN);
  throw new Error("Not Authorized to modify this playlist");
 }
 const songId = req.params.songId;

 //Check if song is in the  playlist
 if (!playlist.songs.includes(songId)) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Song is not available in the playlist");
 }
 //Remove songs from the playlist
 playlist.songs = playlist.songs.filter((id) => {
  id.toString() !== songId;
 });
 await playlist.save();
 res.status(StatusCodes.OK).json({ message: "Song removed from the playlist" });
});

//@desc - Add Colaborator
//@route - PUT /api/playlist/:id/add-colaborator
//@access - Private
const addColaborator = asyncHandler(async (req, res) => {
 const userId = req.body.userId;
 if (!userId) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("User ID is required!");
 }
 //Check if user exists
 const user = await User.findById(userId);
 if (!user) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("User is not found!");
 }

 const playlist = await Playlist.findById(req.params.id);
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //Only creator can add collaborator
 if (!playlist.creator.equals(req.user._id)) {
  res.status(StatusCodes.FORBIDDEN);
  throw new Error("Only the playlist creator can add collaborators");
 }
 //Checks if user is already a collaborator
 if (playlist.collaborators.includes(userId)) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("This user is already included");
 }
 //aDuser to the collaborator
 playlist.collaborators.push(userId);
 await playlist.save();

 res.status(StatusCodes.OK).json({ message: "Collaborator added!" });
});

//@desc - Remove Colaborator
//@route - PUT /api/playlist/:id/remove-colaborator
//@access - Private
const removeColaborator = asyncHandler(async (req, res) => {
 const userId = req.body.userId;
 if (!userId) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("User ID is required!");
 }
 //Get the playlist
 const playlist = await Playlist.findById(req.params.id);
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //Only creator can remove collaborator
 if (!playlist.creator.equals(req.user._id)) {
  res.status(StatusCodes.FORBIDDEN);
  throw new Error("Only the playlist creator can remove collaborators");
 }
 //Checks if user is already removed from playlist as a collaborator
 if (!playlist.collaborators.includes(userId)) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("This user is already removed!");
 }
 //Remove from playlist to the collaborator
 playlist.collaborators = playlist.collaborators.filter((id) => {
  id.toString() !== userId;
 });
 await playlist.save();

 res.status(StatusCodes.OK).json({ message: "Collaborator removed!" });
});

//@desc - Get featured playlists
//@route - GET /api/playlist/featured?limit=5
//@access - Private
const getFeaturedPlaylists = asyncHandler(async (req, res) => {
 const { limit = 5 } = req.query;
 const filter = { isPublic: true };
 const playlists = await Playlist.find(filter)
  .limit(+limit)
  .sort({ followers: -1 })
  .populate("creator", "name profilePicture")
  .populate("collaborators", "name profilePicture");
 res.status(StatusCodes.OK).json({ playlists });
});

module.exports = {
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
};
