const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Album = require("../models/Album");
const Song = require("../models/Song");
const Artist = require("../models/Artist");
const generateToken = require("../utils/generateToken");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

//@desc - Create new Album
//@route - POST /api/album
//@access - Private/ only admin can create album

const createAlbum = asyncHandler(async (req, res) => {
 //Check if request body is defined
 console.log(req.body);

 if (!req.body) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Request body is required!");
 }
 const { title, artistId, releaseDate, genre, description, isExplicit } =
  req.body;
 //Validations
 if (!title || !artistId || !releaseDate || !genre || !description) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error(
   "Title, artist, releaseDate, genre and description is required!",
  );
 }
 if (title.length < 5 || title.length > 50) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error(
   "Title length must be atleast from 5 characters to 50 characters",
  );
 }
 if (description.length < 10 || description.length > 300) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error(
   "Description length must be in between 10 to 300 characters!",
  );
 }
 //Check if artist does not exist
 const existingArtist = await Artist.findById(artistId);
 if (!existingArtist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error(
   "This Artist does not exist on panel, please create it's profile",
  );
 }
 console.log(existingArtist);

 //check if Album is already existed!
 const existingAlbum = await Album.findOne({ title });
 if (existingAlbum) {
  res.status(StatusCode.BAD_REQUEST);
  throw new Error("This album existed already!");
 }
 console.log(existingAlbum);
 //Upload cover Image
 let imageUrl = "";
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/album");
  imageUrl = result.secure_url;
 }
 console.log(imageUrl);

 //create album
 const album = await Album.create({
  title,
  artist: artistId,
  releaseDate: releaseDate ? new Date(releaseDate) : Date.now(),
  coverImage: imageUrl || undefined,
  genre,
  description,
  isExplicit: isExplicit === "true",
 });
 console.log(album);

 //Add album to artist's album
 existingArtist.albums.push(album._id);
 await existingArtist.save();
 res.status(StatusCodes.CREATED).json(album);
});

//@desc - Get all Albums
//@route - GET /api/albums
//@access - Public
const getAlbums = asyncHandler(async (req, res) => {});

//@desc - Get Album by ID
//@route - GET /api/album/:id
//@access - Public
const getAlbumById = asyncHandler(async (req, res) => {});

//@desc - Update Album
//@route - PUT /api/album/:i
//@access - Priva te
const updateAlbum = asyncHandler(async (req, res) => {});

//@desc - Delete Single Album
//@route - DELETE /api/album/:id
//@access - Private/Admin
const deleteAlbum = asyncHandler(async (req, res) => {});

//@desc - Add songs in Album
//@route - PUT /api/album/:id/add-songs
//@access - Private/Admin
const addSongs = asyncHandler(async (req, res) => {});

//@desc - Remove songs from Album
//@route - PUT /api/album/:id/remove-songs/:songId
//@access - Private/Admin
const removeSongs = asyncHandler(async (req, res) => {});

//@desc - Get newly released songs
//@route - GET /api/album/songs/new?limit=10
//@access - Public
const newReleases = asyncHandler(async (req, res) => {});

module.exports = {
 createAlbum,
 getAlbums,
 getAlbumById,
 updateAlbum,
 deleteAlbum,
 addSongs,
 removeSongs,
 newReleases,
};
