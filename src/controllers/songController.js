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
 let album = null;
 if (albumId) {
  album = await Album.findById(albumId);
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
  featuredArtists: featuredArtist ? JSON.parse(featuredArtist) : [],
  coverImage: coverImageUrl,
 });
 //Add songs into Artist songs
 artist.songs.push(song._id);
 await artist.save();
 //add song to album if album id is provided
 if (album) {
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
const getSongs = asyncHandler(async (req, res) => {
 const { artist, genre, search, page = 1, limit = 10 } = req.query;
 const conditions = [];
 if (genre !== undefined && typeof genre !== "string") {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Genre must be a string.");
 }
 if (genre?.trim()) {
  const genreTerm = genre.trim();
  const escapedGenre = genreTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  conditions.push({
   $or: [{ genres: genreTerm }, { genres: { $regex: `"${escapedGenre}"` } }],
  });
 }
 if (search !== undefined && typeof search !== "string") {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Search must be a string.");
 }
 if (search?.trim()) {
  const searchTerm = search.trim();
  conditions.push({
   $or: [{ title: { $regex: searchTerm, $options: "i" } }],
  });
 }
 const filter = conditions.length ? { $and: conditions } : {};
 console.log(filter);

 //Count total artists with filter
 const count = await Song.countDocuments(filter);
 //Pagination
 const skip = (parseInt(page) - 1) * parseInt(limit);
 //Get Songs
 const songs = await Song.find(filter)
  .sort({ releaseDate: -1 })
  .limit(+limit)
  .skip(skip)
  .populate("artist", "name image")
  .populate("album", "title coverImage")
  .populate("featuredArtists", "name");
 res.status(StatusCodes.OK).json({
  songs,
  page: +page,
  pages: Math.ceil(count / parseInt(limit)),
  totalSongs: count,
 });
});

//@desc - Get Song by ID
//@route - GET /api/song/:id
//@access - Public
const getSongById = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const song = await Song.findById(id)
  .populate("artist", "name image")
  .populate("album", "title coverImage")
  .populate("featuredArtists", "name");
 if (song) {
  song.plays += 1;
  await song.save();
  res.status(StatusCodes.OK).json(song);
 } else {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Song not found");
 }
});
//@desc - Update Single Song
//@route - PUT /api/song/:id
//@access - Private
const updateSong = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const {
  title,
  artist,
  duration,
  album,
  lyrics,
  genre,
  isExplicit,
  featuredArtist,
 } = req.body;
 const song = await Song.findById(id);
 if (!song) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Song not found!");
 }
 //Update song details
 if (title !== undefined) song.title = title;
 if (genre !== undefined) song.genre = genre;
 if (album !== undefined) song.album = album;
 if (lyrics !== undefined) song.lyrics = lyrics;
 song.featuredArtists = featuredArtist
  ? JSON.parse(featuredArtist)
  : song.featuredArtists;
 if (isExplicit !== undefined) song.isExplicit = isExplicit;
 if (artist !== undefined) song.artist = artist;
 if (duration !== undefined) song.duration = duration;
 //Update cover image if provided
 if (req.files && req.files.cover) {
  const result = await uploadToCloudinary(
   req.files.cover[0].path,
   "spotify/covers",
  );
  song.image = result.secure_url;
 }
 //Update audio if provied
 if (req.files && req.files.audio) {
  const result = await uploadLargeAudioToCloudinary(
   req.files.audio[0].path,
   "spotify/audio",
  );
  song.audio = result.secure_url;
 }
 await song.save();
 res.status(StatusCodes.OK).json(song);
});

//@desc - Delete Single Song
//@route - DELETE /api/song/:id
//@access - Private
const deleteSong = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const song = await Song.findById(id);
 if (!song) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Song not found!");
 }
 //Remove song's from artist's songs
 await Artist.updateOne({ _id: song.artist }, { $pull: { songs: song._id } });
 //Remove song from Album if it belongs to one
 if (song.album) {
  await Album.updateOne({ _id: song.album }, { $pull: { songs: song._id } });
 }
 await song.deleteOne();
 res.status(StatusCodes.OK).json({ message: "Song deleted successfully!" });
});

//@desc - Get Top songs by plays
//@route - GET /api/song/to p?limit=5
//@access - Public
const getTopSongs = asyncHandler(async (req, res) => {
 const { limit } = req.query;
 const filter = {};
 const songs = await Song.find()
  .sort({ plays: -1 })
  .limit(limit)
  .populate("artist", "name image")
  .populate("album", "title coverImage");
 if (songs.length < 0) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Songs not found!");
 }
 res.status(StatusCodes.OK).json({ songs });
});

//@desc - Get new released songs
//@route - GET /api/song/new-releases?limit=5
//@access - Public
const getNewReleasedSongs = asyncHandler(async (req, res) => {
  const { limit=10 } = req.query;
 const filter = {};
 const songs = await Song.find()
  .sort({ createdAt: -1 })
  .limit(limit)
  .populate("artist", "name image")
  .populate("album", "title coverImage");
 if (songs.length < 0) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Songs not found!");
 }
 res.status(StatusCodes.OK).json({ songs });
});

module.exports = {
 createSong,
 getSongs,
 getSongById,
 updateSong,
 deleteSong,
 getTopSongs,
 getNewReleasedSongs,
}; 
