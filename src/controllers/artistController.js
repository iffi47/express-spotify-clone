const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Artist = require("../models/Artist");
require("../models/Song");
require("../models/Album");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

//@desc - Register new user
//@route - POST /api/user/register
//@access - Public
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
 const existingArtist = await Artist.findOne({ name });
 if (existingArtist) {
  res.status(StatusCodes.BAD_REQUEST);
  throw new Error("Artist already existed!");
 }
 //If user is uploading an image
 const imageUrl = "";
 if (req.file) {
  const result = await uploadToCloudinary(req.file.path, "spotify/artists");
  imageUrl = result.secure_url;
 }
 //Create new Artist
 const artist = await Artist.create({
  name,
  bio,
  genres,
  isVerified: true,
  image: imageUrl,
 });
 if (artist) {
  res.status(StatusCodes.CREATED).json(artist);
 } else {
  res.status(StatusCodes.BAD_REQUEST);
 }
});

module.exports = { createArtist };
