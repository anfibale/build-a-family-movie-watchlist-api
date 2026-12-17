import express from "express";
import {
  getWatchlist,
  addMovie,
  updateMovie,
  deleteMovie,
} from "../utils/db.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeModification } from "../middleware/authorize.js";

const router = express.Router();

router.use(authenticate);

function normalizeId(id) {
  const num = Number(id);
  return Number.isNaN(num) ? id : num;
}

router.get("/:userId", (req, res) => {
  const userId = normalizeId(req.params.userId);
  const watchlist = getWatchlist(userId);

  if (!watchlist) {
    return res.status(404).json({ error: "Watchlist not found." });
  }

  return res.status(200).json(watchlist);
});

router.post("/:userId/movies", authorizeModification, (req, res) => {
  const userId = normalizeId(req.params.userId);
  const addedMovie = addMovie(userId, req.body || {});

  if (!addedMovie) {
    return res.status(404).json({ error: "User not found." });
  }

  return res.status(201).json(addedMovie);
});

router.put("/:userId/movies/:movieId", authorizeModification, (req, res) => {
  const userId = normalizeId(req.params.userId);
  const movieId = normalizeId(req.params.movieId);
  const updatedMovie = updateMovie(userId, movieId, req.body || {});

  if (!updatedMovie) {
    return res.status(404).json({ error: "Movie not found." });
  }

  return res.status(200).json(updatedMovie);
});

router.delete("/:userId/movies/:movieId", authorizeModification, (req, res) => {
  const userId = normalizeId(req.params.userId);
  const movieId = normalizeId(req.params.movieId);
  const deleted = deleteMovie(userId, movieId);

  if (!deleted) {
    return res.status(404).json({ error: "Movie not found." });
  }

  return res.status(200).json({ message: "Movie removed from watchlist." });
});

export default router;
