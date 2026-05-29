import express from 'express';
import {
  saveNumber,
  updateNumberByIndex,
  deleteNumberByIndex,
  deleteFullDay,
  bulkDeleteIndices,
  bulkDeleteDates,
  getIndexValue,
  saveMultipleNumbersAuto,
  resetNumbers,
  getTodayNumbers,
  getYesterdayNumbers,
  getAllHistory,
  getNumbersByDate,
  getNextAvailableIndex
} from '../controllers/resultController.js';

const router = express.Router();

// 📌 Save/Update APIs
router.post('/save', saveNumber);
router.put('/update', updateNumberByIndex);

// 📌 Delete APIs
router.delete('/delete/:date/:index', deleteNumberByIndex);
router.delete('/delete-day/:date', deleteFullDay);
router.post('/bulk-delete-indices', bulkDeleteIndices);
router.post('/bulk-delete-dates', bulkDeleteDates);

// 📌 Get APIs
router.get('/index/:date/:index', getIndexValue);
router.get('/next-index', getNextAvailableIndex);
router.get('/today', getTodayNumbers);
router.get('/yesterday', getYesterdayNumbers);
router.get('/history', getAllHistory);
router.get('/date/:date', getNumbersByDate);

// 📌 Legacy/Additional APIs
router.post('/save-multiple', saveMultipleNumbersAuto);
router.post('/reset', resetNumbers);

export default router;