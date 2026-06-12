import express from "express";
const router = express.Router();
export default router;

import {
  createPlaylist,
  getPlaylistById,
  getPlaylists,
} from "#db/queries/playlists";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";
import { getTracksByPlaylistId } from "#db/queries/tracks";
import requireUser from "#middlewares/requireUser";
import requireBody from "#middlewares/requireBody";

// All playlist routes require authentication
router.use(requireUser);

router.get("/", async (req, res, next) => {
  try {
    const playlists = await getPlaylists(req.user.id);
    res.send(playlists);
  } catch (err) {
    next(err);
  }
});

router.post("/", requireBody(["name", "description"]), async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const playlist = await createPlaylist(name, description, req.user.id);
    res.status(201).send(playlist);
  } catch (err) {
    next(err);
  }
});

router.param("id", async (req, res, next, id) => {
  try {
    const playlist = await getPlaylistById(id);
    if (!playlist) return res.status(404).send("Playlist not found.");
    req.playlist = playlist;
    next();
  } catch (err) {
    next(err);
  }
});

router.get("/:id", (req, res) => {
  if (req.playlist.user_id !== req.user.id)
    return res.status(403).send("Forbidden.");
  res.send(req.playlist);
});

router.get("/:id/tracks", async (req, res, next) => {
  if (req.playlist.user_id !== req.user.id)
    return res.status(403).send("Forbidden.");
  try {
    const tracks = await getTracksByPlaylistId(req.playlist.id);
    res.send(tracks);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/tracks", requireBody(["trackId"]), async (req, res, next) => {
  if (req.playlist.user_id !== req.user.id)
    return res.status(403).send("Forbidden.");
  try {
    const playlistTrack = await createPlaylistTrack(req.playlist.id, req.body.trackId);
    res.status(201).send(playlistTrack);
  } catch (err) {
    next(err);
  }
});