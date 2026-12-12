const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Album = require("../models/Album");
const Song = require("../models/Song");
const Artist = require("../models/Artist");
const generateToken = require("../utils/generateToken");
const {
 uploadToCloudinary,
 uploadLargeAudioToCloudinary,
} = require("../utils/cloudinaryUpload");

//@desc - Create new Song
//@route - POST /api/song
//@access - Admin only/Private

const createSong = asyncHandler(async (req, res) => {
 const {
  title,
  artistId,
  duration,
  albumId,
  lyrics,
  genre,
  isExplicit,
  featuredArtist,
 } = req.body;
 const artist = await Artist.findById(artistId);
 if (!artist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Artist not found!");
 }
 //Check album is existed if provided
 if (albumId) {
  const album = await Album.findById(albumId);
  if (!album) {
   res.status(StatusCodes.NOT_FOUND);
   throw new Error("Album not found!");
  }
 }
 //Upload audio file
 if (!req.files || !req.files.audio) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Audio file is required");
 }
 const audioResult = await uploadLargeAudioToCloudinary(
  req.files.audio[0].path,
  "spotify/songs",
 );
 //upload cover image if provied
 let coverImageUrl = "";
 if (req.files && req.files.cover) {
  const imageResult = await uploadToCloudinary(
   req.files.cover[0].path,
   "spotify/covers",
  );
  coverImageUrl = imageResult.secure_url;
 }
 //Create song
 const song = await Song.create({
  title,
  artist: artistId,
  duration,
  album: albumId || null,
  lyrics,
  audioUrl: audioResult.secure_url,
  genre,
  isExplicit: isExplicit === "true",
  featuredArtist: featuredArtist ? JSON.parse(featuredArtist) : [],
  coverImage: coverImageUrl,
 });
 //Add songs into Artist songs
 artist.songs.push(song._id);
 await Artist.save();
 //add song to album if album id is provided
 if (albumId) {
  const album = await Album.findById(albumId);
  album.songs.push(song._id);
  await album.save();
 }
 res.status(StatusCodes.CREATED).json({
  song,
 });
});

//@desc - Get all Songs list with filtering and pagination
//@route - GET /api/song?genre=Rock&search=pink&page=1&limit=10
//@access - Public
const getSongs = asyncHandler(async (req, res) => {});

//@desc - Get Song by ID
//@route - GET /api/song/:id
//@access - Public
const getSongById = asyncHandler(async (req, res) => {});
//@desc - Update Single Song
//@route - PUT /api/song/:id
//@access - Private
const updateSong = asyncHandler(async (req, res) => {});

//@desc - Delete Single Song
//@route - DELETE /api/song/:id
//@access - Private
const deleteSong = asyncHandler(async (req, res) => {});

//@desc - Get Top songs by plays
//@route - GET /api/song/top?limit=5
//@access - Public
const getTopSongs = asyncHandler(async (req, res) => {});

//@desc - Get new released songs
//@route - GET /api/song/new-releases?limit=5
//@access - Public
const getNewReleasedSongs = asyncHandler(async (req, res) => {});

module.exports = {
 createSong,
 getSongs,
 getSongById,
 updateSong,
 deleteSong,
 getTopSongs,
 getNewReleasedSongs,
};
