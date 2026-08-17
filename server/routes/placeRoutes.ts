import { Router } from 'express';
import { db, SEED_DESTINATIONS } from '../db/database';
import { requireAuth, AuthenticatedRequest } from '../middleware/authMiddleware';

const router = Router();

// Get destinations catalog
router.get('/destinations', (req, res) => {
  return res.json(SEED_DESTINATIONS);
});

// Get places with optional filters
router.get('/places', (req, res) => {
  const { destination, category } = req.query;
  const places = db.getPlaces(
    destination ? String(destination) : undefined,
    category ? String(category) : undefined
  );
  return res.json(places);
});

// Get place details by ID
router.get('/places/:id', (req, res) => {
  const place = db.getPlaceById(req.params.id);
  if (!place) return res.status(404).json({ error: 'Place not found.' });
  return res.json(place);
});

// Get user saved places
router.get('/saved-places', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const saved = db.getSavedPlaces(req.user.id);
  return res.json(saved);
});

// Bookmark a place
router.post('/saved-places', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const { place_id, notes } = req.body;
  if (!place_id) return res.status(400).json({ error: 'place_id is required.' });

  const saved = db.savePlace(req.user.id, place_id, notes);
  db.recordEvent('place_saved', req.user.id, { place_id });
  return res.status(201).json(saved);
});

// Remove bookmark
router.delete('/saved-places/:placeId', requireAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const success = db.removeSavedPlace(req.user.id, req.params.placeId);
  return res.json({ message: 'Place removed from saved items.', success });
});

export default router;
