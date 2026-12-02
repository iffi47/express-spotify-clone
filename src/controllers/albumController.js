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

const createAlbum = asyncHandler(async (req, res) => {});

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
//@access - Private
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
