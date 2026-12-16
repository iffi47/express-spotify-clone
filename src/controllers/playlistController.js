const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const Song = require("../models/Song");
const Artist = require("../models/Artist");
const Playlist = require("../models/Playlist");
const generateToken = require("../utils/generateToken");
const {
 uploadToCloudinary,
 uploadLargeAudioToCloudinary,
} = require("../utils/cloudinaryUpload");

//@desc - Create new Playlist
//@route - POST /api/playlist
//@access - Private/ only admin can create album
const createPlaylist = asyncHandler(async (req, res) => {});

//@desc - Get all Playlists
//@route - GET /api/playlist?genre=Rock&search=pink&page=1&limit=10
//@access - Public
const getPlaylist = asyncHandler(async (req, res) => {});

//@desc - Get user playlist
//@route - GET /api/playlist/user/me
//@access - Private
const getUserPlaylist = asyncHandler(async (req, res) => {});

//@desc - Get Playlist by ID
//@route - GET /api/playlist/:id
//@access - Public
const getPlaylistById = asyncHandler(async (req, res) => {});

//@desc - Update Playlist
//@route - PUT /api/playlist/:id
//@access - Private
const updatePlaylist = asyncHandler(async (req, res) => {});

//@desc - Delete Album
//@route - DELETE /api/playlist/:id
//@access - Private
const deletePlaylist = asyncHandler(async (req, res) => {});

//@desc - Add Songs to playlist
//@route - PUT /api/playlist/:id/add-songs
//@access - Private
const addSongsToPlaylist = asyncHandler(async (req, res) => {});

//@desc - Remove Songs to playlist
//@route - PUT /api/playlist/:id/remove-songs
//@access - Private
const removeSongsToPlaylist = asyncHandler(async (req, res) => {});

//@desc - Add Colaborator
//@route - PUT /api/playlist/:id/add-colaborator
//@access - Private
const addColaborator = asyncHandler(async (req, res) => {});

//@desc - Remove Colaborator
//@route - PUT /api/playlist/:id/remove-colaborator
//@access - Private
const removeColaborator = asyncHandler(async (req, res) => {});

//@desc - Get featured playlists
//@route - GET /api/playlist/featured?limit=5
//@access - Private
const getFeaturedPlaylists = asyncHandler(async (req, res) => {});

module.exports = {
 createPlaylist,
 getPlaylist,
 getPlaylistById,
 getUserPlaylist,
 deletePlaylist,
 updatePlaylist,
 addSongsToPlaylist,
 removeSongsToPlaylist,
 addColaborator,
 removeColaborator,
 getFeaturedPlaylists,
};
