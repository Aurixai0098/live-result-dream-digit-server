import express from 'express';
import {
  saveNumberAuto,
  saveMultipleNumbersAuto,
  resetNumbers,
  getTodayNumbers,
  getYesterdayNumbers,
  getAllHistory,
  getNumbersByDate,
  getNextAvailableIndex
} from '../controllers/resultController.js';

const router = express.Router();

// POST /api/results/save - Auto-save number to next available index
router.post('/save', saveNumberAuto);

// POST /api/results/save-multiple - Auto-save multiple numbers
router.post('/save-multiple', saveMultipleNumbersAuto);

// POST /api/results/reset - Reset numbers (all or specific index)
router.post('/reset', resetNumbers);

// GET /api/results/next-index - Get next available index info
router.get('/next-index', getNextAvailableIndex);

// GET /api/results/today - Get today's numbers
router.get('/today', getTodayNumbers);

// GET /api/results/yesterday - Get yesterday's numbers
router.get('/yesterday', getYesterdayNumbers);

// GET /api/results/history - Get all history
router.get('/history', getAllHistory);

// GET /api/results/date/:date - Get numbers by specific date
router.get('/date/:date', getNumbersByDate);

export default router;