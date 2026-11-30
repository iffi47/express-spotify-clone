const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Artist = require("../models/Artist");
require("../models/Song");
require("../models/Album");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

//@desc - Register new user
//@route - POST /api/artist
//@access - Admin only
const createArtist = asyncHandler(async (req, res) => {
 //if no body comes
 if (!req.body) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Request body is required!");
 }
 const { name, bio, genres, image, isVerified } = req.body;
 if (!name || !bio || !genres) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Data is required!");
 }
 let artistGenres = genres;
 if (typeof genres === "string") {
  try {
   artistGenres = JSON.parse(genres);
  } catch {
   artistGenres = [genres];
  }
 }
 if (!Array.isArray(artistGenres)) artistGenres = [artistGenres];
 if (!artistGenres.length || artistGenres.some((genre) => typeof genre !== "string" || !genre.trim())) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Genres must be a non-empty list of strings.");
 }
 artistGenres = artistGenres.map((genre) => genre.trim());
 const existingArtist = await Artist.findOne({ name });
 if (existingArtist) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Artist already existed!");
 }
 //If user is uploading an image
 let imageUrl = "";
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/artists");
  imageUrl = result.secure_url;
 }
 //Create new Artist
 const artist = await Artist.create({
  name,
  bio,
  genres: artistGenres,
  isVerified: true,
  image: imageUrl,
 });
 if (artist) {
  res.status(StatusCodes.CREATED).json(artist);
 } else {
  res.status(StatusCodes.BAD_REQUEST);
 }
});

//@desc - Get all Artists list with filtering and pagination
//@route - POST /api/artist?genre=Rock&search=pink&page=1&limit=10
//@access - Public
const getArtists = asyncHandler (async (req, res) => {
  const { genre, search, page = 1, limit = 10 } = req.query;
  const conditions = [];
  if (genre !== undefined && typeof genre !== "string") {
   res.status(StatusCodes.BAD_REQUEST);
   throw new Error("Genre must be a string.");
  }
  if (genre?.trim()) {
   const genreTerm = genre.trim();
   const escapedGenre = genreTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
   conditions.push({
    $or: [
     { genres: genreTerm },
     { genres: { $regex: `"${escapedGenre}"` } },
    ],
   });
  }
  if (search !== undefined && typeof search !== "string") {
   res.status(StatusCodes.BAD_REQUEST);
   throw new Error("Search must be a string.");
  }
  if (search?.trim()) {
   const searchTerm = search.trim();
   conditions.push({ $or: [
    { name: { $regex: searchTerm, $options: "i" } },
    { bio: { $regex: searchTerm, $options: "i" } },
   ] });
  }
  const filter = conditions.length ? { $and: conditions } : {};
  //Count total artists with filter
  const count = await Artist.countDocuments(filter);
  //Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  //Get Artists
  const artists = await Artist.find(filter)
   .sort({ followers: -1 })
   .limit(+limit)
   .skip(skip);
  res.status(StatusCodes.OK).json({
   artists,
   page: +page,
   pages: Math.ceil(count / parseInt(limit)),
   totalArtist: count,
  });
})


module.exports = { createArtist, getArtists };
