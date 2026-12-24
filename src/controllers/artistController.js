const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Artist = require("../models/Artist");
const Song = require("../models/Song");
const Album = require("../models/Album");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

const normalizeGenres = (genres) => {
 let parsedGenres = genres;
 if (typeof genres === "string") {
  try {
   parsedGenres = JSON.parse(genres);
  } catch {
   parsedGenres = [genres];
  }
 }
 if (!Array.isArray(parsedGenres)) parsedGenres = [parsedGenres];
 if (
  !parsedGenres.length ||
  parsedGenres.some((genre) => typeof genre !== "string" || !genre.trim())
 ) {
  return null;
 }
 return parsedGenres.map((genre) => genre.trim());
};

//@desc - Create new Artist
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
 const artistGenres = normalizeGenres(genres);
 if (!artistGenres) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Genres must be a non-empty list of strings.");
 }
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
//@route - GET /api/artist?genre=Rock&search=pink&page=1&limit=10
//@access - Public
const getArtists = asyncHandler(async (req, res) => {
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
   $or: [
    { name: { $regex: searchTerm, $options: "i" } },
    { bio: { $regex: searchTerm, $options: "i" } },
   ],
  });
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
  artists: artists.map((artist) => ({
   ...artist.toObject(),
   followers: Array.isArray(artist.followers)
    ? Number(artist.followers[0] ?? 0)
    : (artist.followers ?? 0),
  })),
  page: +page,
  pages: Math.ceil(count / parseInt(limit)),
  totalArtist: count,
 });
});
//@desc - Get Artist by ID
//@route - GET /api/artist/:id
//@access - Public
const getArtistById = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const artist = await Artist.findById(id).select("-isVerified").populate("songs","title duration")
 if(artist){
  res.status(StatusCodes.OK).json(artist)
 }else{
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Artist not found")
 }
});

//@desc - Update Single Artist
//@route - PUT /api/artist/:i
//@access - Private
const updateArtist = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const { name, bio, genres, isVerified } = req.body;
 const artist = await Artist.findById(id);
 if (!artist) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Artist not found");
 }

 if (name !== undefined) artist.name = name;
 if (bio !== undefined) artist.bio = bio;
 //  if (genres !== undefined) {
 //   const artistGenres = normalizeGenres(genres);
 //   if (!artistGenres) {
 //    res.status(StatusCodes.BAD_REQUEST);
 //    throw new Error("Genres must be a non-empty list of strings.");
 //   }
 //   artist.genres = artistGenres;
 //  }
 if (isVerified !== undefined) artist.isVerified = isVerified;
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/artists");
  artist.image = result.secure_url;
 }
 await artist.save();
 res.status(StatusCodes.OK).json(artist);
});


//@desc - Delete Single Artist
//@route - DELETE /api/artist/:i
//@access - Private
const deleteArtist = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const artist = await Artist.findById(id);
 if(artist){
   await Song.deleteMany({artist: artist._id});
   await Album.deleteMany({artist: artist._id});
   await Artist.deleteOne({ _id: artist._id });
   res.status(StatusCodes.OK).json({message:"Artist removed!"})
 }else{
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Artist not found!")
 }
});

//@desc - get top 10 artists
//@route - GET /api/artists/top?limit=10
//@access - Public
const getTopTenArtists = asyncHandler(async (req, res) => {
 const {limit }= req.query;
 const artist = await Artist.find().sort({followers:-1}).limit(+limit);
 if(!artist|| artist.length===0){
  res.status(StatusCodes.NOT_FOUND)
  throw new Error("Data not found!")
 }
 res.status(StatusCodes.OK).json({message:"Successfull", artists: artist});
});

//@desc - get artist top songs
//@route - GET /api/artists/:id/top-songs?limit=10
//@access - Public
const getTopSongsOfArtist= asyncHandler(async (req, res) => {
  const {limit} = req.query;
 const songs = await Song.find().sort({plays:-1}).limit(+limit).populate("album", "title coverImage");
 if(songs.length>0){
  res.status(StatusCodes.OK).json({message:"Data fetch successfully!", songs})
 }else{
  res.status(StatusCodes.NOT_FOUND)
  throw new Error("Data not found!")
 }
});

module.exports = {
 createArtist,
 getArtists,
 getArtistById,
 updateArtist,
 deleteArtist,
 getTopTenArtists,
 getTopSongsOfArtist,
};
