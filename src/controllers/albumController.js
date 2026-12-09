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
 //check if Album is already existed!
 const existingAlbum = await Album.findOne({ title });
 if (existingAlbum) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("This album existed already!");
 }
 //Upload cover Image
 let imageUrl = "";
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/album");
  imageUrl = result.secure_url;
 }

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

 //Add album to artist's album
 existingArtist.albums.push(album._id);
 await existingArtist.save();
 res.status(StatusCodes.CREATED).json(album);
});

//@desc - Get all Albums
//@route - GET /api/albums?genre=Rock&search=pink&page=1&limit=10
//@access - Public
const getAlbums = asyncHandler(async (req, res) => {
 const { title, genre, artist, search, limit = 10, page = 1 } = req.query;
 const conditions = [];
 let filter = {};
 if (genre !== undefined && typeof genre !== "string") {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Genre must be a string.");
 }
 if (genre?.trim()) {
  filter.genre = genre;
 }
 if (search !== undefined && typeof search !== "string") {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Search must be a string.");
 }
 if (search?.trim()) {
  const searchTerm = search.trim();
  conditions.push({
   $or: [{ description: { $regex: searchTerm, $options: "i" } }],
  });
 }
 if (title !== undefined && typeof title !== "string") {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("title must be string!");
 }
 if (title?.trim()) {
  const titleTerm = title.trim();
  conditions.push({
   $or: [{ title: { $regex: titleTerm, $options: "i" } }],
  });
 }
 filter = conditions.length ? { $and: conditions } : {};
 //Count total artists with filter
 const count = await Album.countDocuments(filter);
 //Pagination
 const skip = (parseInt(page) - 1) * parseInt(limit);
 //Get Albums
 const albums = await Album.find(filter)
  .sort({ likes: -1 })
  .limit(+limit)
  .skip(skip)
  .populate("artist", "name image");
 res.status(StatusCodes.OK).json({
  albums,
  page: +page,
  pages: Math.ceil(count / parseInt(limit)),
  totalAlbums: count,
 });
});

//@desc - Get Album by ID
//@route - GET /api/album/:id
//@access - Public
const getAlbumById = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const album = await Album.findById(id)
  .select("-isExplicit")
  .populate("artist", "name image");
 if (album) {
  res.status(StatusCodes.OK).json(album);
 } else {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("album not found");
 }
});

//@desc - Update Album
//@route - PUT /api/album/:i
//@access - Priva te
const updateAlbum = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const { title, artistId, releaseDate, description, isExplicit } = req.body;
 const album = await Album.findById(id);
 if (!album) {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Album not found");
 }
 if (artistId !== undefined) {
  const artist = await Artist.findById(artistId);
  if (!artist) {
   res.status(StatusCodes.NOT_FOUND);
   throw new Error("Artist not found");
  }
  album.artist = artist._id;
 }
 if (title !== undefined) album.title = title;
 if (description !== undefined) album.description = description;
 if (releaseDate !== undefined) album.releaseDate = releaseDate;
 //  if (genres !== undefined) {
 //   const albumGenres = normalizeGenres(genres);
 //   if (!albumGenres) {
 //    res.status(StatusCodes.BAD_REQUEST);
 //    throw new Error("Genres must be a non-empty list of strings.");
 //   }
 //   album.genres = albumGenres;
 //  }
 if (isExplicit !== undefined) album.isExplicit = isExplicit;
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/album");
  album.coverImage = result.secure_url;
 }
 await album.save();
 res.status(StatusCodes.OK).json(album);
});

//@desc - Delete Single Album
//@route - DELETE /api/album/:id
//@access - Private/Admin
const deleteAlbum = asyncHandler(async (req, res) => {
 const id = req.params.id;
 const album = await Album.findById(id);
 if (album) {
  //Remove album from artist's albums
  await Artist.updateOne(
   { _id: album.artist },
   { $pull: { albums: album._id } },
  );
  //Remove album from associated songs
  await Song.updateMany({ album: album._id }, { $pull: { album: album._id } });
  //Delete Album
  await Album.deleteOne({ _id: album._id });
  res.status(StatusCodes.OK).json({ message: "Album removed!" });
 } else {
  res.status(StatusCodes.NOT_FOUND);
  throw new Error("Album not found!");
 }
});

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
