const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const User = require("../models/User");
const Song = require("../models/Song");
require("../models/Album");
const Artist = require("../models/Artist");
require("../models/Playlist");
const Playlist = require("../models/Playlist");
const generateToken = require("../utils/generateToken");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

//@desc - Register new user
//@route - POST /api/user/register
//@access - Public
const registerUser = asyncHandler(async (req, res) => {
 //Get the payload
 const { name, email, password } = req.body;
 //Check if user already existed
 const userExists = await User.findOne({ email });
 if (userExists) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("User already exists!");
 }
 //create new user
 const user = await User.create({
  name,
  email,
  password,
 });
 if (user) {
  res.status(StatusCodes.CREATED).json({
   _id: user._id,
   name: user.name,
   email: user.email,
   isAdmin: user.isAdmin,
   profilePicture: user.profilePicture,
  });
 } else {
  res.status(StatusCodes.BAD_REQUEST);
 }
});


//@desc - Register new user
//@route - POST /api/user/register
//@access - Public
const loginUser = asyncHandler(async (req, res) =>{
  const {email, password}= req.body;
  //Find the user
  const user = await User.findOne({email});
  //check if users exists and password matches
  if(user && (await user.matchPassword(password))){
    res.status(StatusCodes.OK).json({
     _id: user._id,
     email: user.email,
     isAdmin: user.isAdmin,
     profilePicture: user.profilePicture,
     token: generateToken(user._id),
    });
  }else{
    res.status(StatusCodes.UNAUTHORIZED);
    throw new Error("Invalid email and password!")
  }
})

//GEt user Profile
const getUserProfile= asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password").populate("likedSongs","title artist duration").populate("likedAlbums","title artist coverImage").populate("followedArtists","name image").populate("followedPlaylists","name creator coverImage");
  if(user) {
    res.status(StatusCodes.OK).json(user)
  }else{
    res.status(StatusCodes.NOT_FOUND);
    throw new Error("User not found")
  }
});
//Update user profile
const updateUserProfile = asyncHandler(async (req, res) => {
 const user = await User.findById(req.user._id);
 const { name, email, password } = req.body;
 if (user) {
  user.name = name || user.name;
  user.email = email || user.email;
  //Check if password is being updated
  if (password) {
   user.password = password;
  }
  //check if user is uploading profile picture
  if (req.file) {
   const result = await uploadToCloudinary(req.file.path, "spotify/users");
   user.profilePicture = result.secure_url;
  }
  const updatedUser = await user.save();
  res.status(StatusCodes.OK).json({
   _id: updatedUser._id,
   name: updatedUser.name,
   email: updatedUser.email,
   profilePicture: updatedUser.profilePicture,
   isAdmin: updatedUser.isAdmin,
  });
 } else {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("User not found!");
 }
});
//Toggle Like Songs
const toggleLikeSongs = asyncHandler(async (req, res) => {
 const songId = req.params.songId;
 const user = await User.findById(req.user._id);
 const song = await Song.findById(songId);
 if (!song) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Song not found!");
 }
 if (!user) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("User not found!");
 }
 //Check if song is already likes
 const songIndex = user.likedSongs.indexOf(songId);
 if (songIndex === -1) {
  //Add songs to the liked songs
  user.likedSongs.push(songId);
  song.likes++;
 } else {
  user.likedSongs.splice(songIndex, -1);
  song.likes--;
 }
 await user.save();
 await song.save();
 res.status(StatusCodes.OK).json({
  likedSongs: user.likedSongs,
  message:
   songIndex === -1
    ? "Song added to the liked songs!"
    : "Song removed from the liked songs!",
 });
});
//Toggle Follow Artist
const toggleFollowArtist = asyncHandler(async (req, res) => {
 const artistId = req.params.artistId;
 const user = await User.findById(req.user._id);
 const artist = await Artist.findById(artistId);
 if (!user) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("User not found!");
 }
 if (!artist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Artist not found!");
 }
 //check if artist is already followed
 const artistIndex = user.followedArtists.findIndex(
  (followedArtistId) => followedArtistId.toString() === artistId,
 );
 if (artistIndex === -1) {
  //Add artist to followed artist
  user.followedArtists.push(artistId);
 } else {
  //Remove artist from followed artists
  user.followedArtists.splice(artistIndex, 1);
 }
 await user.save();
 artist.followers = await User.countDocuments({
  followedArtists: artist._id,
 });
 await artist.save();
 res.status(StatusCodes.OK).json({
  followedArtists: user.followedArtists,
  message:
   artistIndex === -1
    ? "Artist has been followed!"
    : "Artist has been unfollowed!",
 });
});
//Toggle Follow Playlist
const toggleFollowPlaylist = asyncHandler(async (req, res) => {
 const playlistId = req.params.id;
 const user = await User.findById(req.user._id);
 if (!user) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("User nott found!");
 }
 const playlist = await Playlist.findById(playlistId);
 if (!playlist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Playlist not found!");
 }
 //Check if user have already followed the playlist
 const playlistIndex = user.followedPlaylists.findIndex(
  (followedPlaylistID) => {
   followedPlaylistID.toString() === playlistId;
  },
 );
 if (playlistIndex === -1) {
  user.followedPlaylists.push(playlistId);
  playlist.followers++;
 } else {
  user.followedPlaylists.splice(playlistIndex, -1);
  if (playlist.followers > 0) {
   playlist.followers--;
  }
 }
 await Promise.all[(user.save(), playlist.save())];
 res.status(StatusCodes.OK).json({
  followedPlaylists: user.followedPlaylists,
  message:
   playlistIndex === -1
    ? "Playlist have been followed"
    : "Playlist have been unfollowed!",
 });
});

module.exports = {
 registerUser,
 loginUser,
 getUserProfile,
 updateUserProfile,
 toggleLikeSongs,
 toggleFollowArtist,
 toggleFollowPlaylist,
};
