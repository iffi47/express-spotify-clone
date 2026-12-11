const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Album = require("../models/Album");
const Song = require("../models/Song");
const Artist = require("../models/Artist");
const generateToken = require("../utils/generateToken");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

//@desc - Create new Song
//@route - POST /api/song
//@access - Admin only/Private

const createSong = asyncHandler(async (req, res) => {});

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
