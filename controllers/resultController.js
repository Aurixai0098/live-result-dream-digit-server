import Result from '../models/Result.js';

// Helper function to format date as YYYY-MM-DD
const formatDate = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper function to get or create today's result
const getOrCreateTodayResult = async (date) => {
  let result = await Result.findOne({ date });
  
  if (!result) {
    result = new Result({
      date,
      numbers: {
        index1: 'WAIT',
        index2: 'WAIT',
        index3: 'WAIT',
        index4: 'WAIT'
      }
    });
    await result.save();
  }
  
  return result;
};

// Helper function to find next available index
const findNextAvailableIndex = (numbers) => {
  const indices = ['index1', 'index2', 'index3', 'index4'];
  
  for (const index of indices) {
    if (numbers[index] === 'WAIT') {
      return index;
    }
  }
  
  return null;
};

// 📌 API 1: Save number to specific index or auto
export const saveNumber = async (req, res) => {
  try {
    const { number, index } = req.body;
    const today = formatDate(new Date());
    
    if (!number) {
      return res.status(400).json({ 
        success: false, 
        error: 'Number is required' 
      });
    }
    
    let result = await Result.findOne({ date: today });
    
    if (!result) {
      result = new Result({
        date: today,
        numbers: {
          index1: 'WAIT',
          index2: 'WAIT',
          index3: 'WAIT',
          index4: 'WAIT'
        }
      });
    }
    
    // If specific index provided, save to that index
    let savedIndex = index;
    if (savedIndex) {
      if (!['index1', 'index2', 'index3', 'index4'].includes(savedIndex)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Invalid index. Use index1, index2, index3, or index4' 
        });
      }
      result.numbers[savedIndex] = number;
    } else {
      // Auto-find next available index
      savedIndex = findNextAvailableIndex(result.numbers);
      if (!savedIndex) {
        return res.status(400).json({ 
          success: false, 
          error: 'All 4 slots are already filled' 
        });
      }
      result.numbers[savedIndex] = number;
    }
    
    result.updatedAt = new Date();
    await result.save();
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      message: `Number saved at ${savedIndex}`,
      data: {
        date: result.date,
        savedIndex: savedIndex,
        numbers: result.numbers,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Save error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to save number' 
    });
  }
};

// 📌 API 2: Update specific index
export const updateNumberByIndex = async (req, res) => {
  try {
    const { date, index, number } = req.body;
    
    if (!date || !index || !number) {
      return res.status(400).json({ 
        success: false, 
        error: 'Date, index, and number are required' 
      });
    }
    
    if (!['index1', 'index2', 'index3', 'index4'].includes(index)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid index' 
      });
    }
    
    let result = await Result.findOne({ date });
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        error: 'No result found for this date' 
      });
    }
    
    result.numbers[index] = number;
    result.updatedAt = new Date();
    await result.save();
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      message: `Updated ${index} to ${number}`,
      data: {
        date: result.date,
        numbers: result.numbers,
        savedCount: savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update number' 
    });
  }
};

// 📌 API 3: Delete single index from a specific date
export const deleteNumberByIndex = async (req, res) => {
  try {
    const { date, index } = req.params;
    
    if (!date || !index) {
      return res.status(400).json({ 
        success: false, 
        error: 'Date and index are required' 
      });
    }
    
    if (!['index1', 'index2', 'index3', 'index4'].includes(index)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid index' 
      });
    }
    
    const result = await Result.findOne({ date });
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        error: 'No result found for this date' 
      });
    }
    
    result.numbers[index] = 'WAIT';
    result.updatedAt = new Date();
    await result.save();
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      message: `Deleted ${index} successfully`,
      data: {
        date: result.date,
        numbers: result.numbers,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete number' 
    });
  }
};

// 📌 API 4: Delete entire day's results
export const deleteFullDay = async (req, res) => {
  try {
    const { date } = req.params;
    
    if (!date) {
      return res.status(400).json({ 
        success: false, 
        error: 'Date is required' 
      });
    }
    
    const result = await Result.findOne({ date });
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        error: 'No result found for this date' 
      });
    }
    
    // Reset all numbers to WAIT
    result.numbers = {
      index1: 'WAIT',
      index2: 'WAIT',
      index3: 'WAIT',
      index4: 'WAIT'
    };
    result.updatedAt = new Date();
    await result.save();
    
    res.json({
      success: true,
      message: `All results for ${date} deleted successfully`,
      data: {
        date: result.date,
        numbers: result.numbers,
        savedCount: 0,
        isComplete: false,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Delete full day error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete results' 
    });
  }
};

// 📌 API 5: Bulk delete multiple indices from a date
export const bulkDeleteIndices = async (req, res) => {
  try {
    const { date, indices } = req.body;
    
    if (!date || !indices || !Array.isArray(indices) || indices.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Date and indices array are required' 
      });
    }
    
    const result = await Result.findOne({ date });
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        error: 'No result found for this date' 
      });
    }
    
    // Delete selected indices
    const deletedIndices = [];
    for (const index of indices) {
      if (['index1', 'index2', 'index3', 'index4'].includes(index)) {
        if (result.numbers[index] !== 'WAIT') {
          result.numbers[index] = 'WAIT';
          deletedIndices.push(index);
        }
      }
    }
    
    result.updatedAt = new Date();
    await result.save();
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      message: `Deleted ${deletedIndices.length} indices successfully`,
      data: {
        date: result.date,
        deletedIndices: deletedIndices,
        numbers: result.numbers,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete indices' 
    });
  }
};

// 📌 API 6: Bulk delete multiple dates
export const bulkDeleteDates = async (req, res) => {
  try {
    const { dates } = req.body;
    
    if (!dates || !Array.isArray(dates) || dates.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Dates array is required' 
      });
    }
    
    const deletedDates = [];
    for (const date of dates) {
      const result = await Result.findOne({ date });
      if (result) {
        result.numbers = {
          index1: 'WAIT',
          index2: 'WAIT',
          index3: 'WAIT',
          index4: 'WAIT'
        };
        result.updatedAt = new Date();
        await result.save();
        deletedDates.push(date);
      }
    }
    
    res.json({
      success: true,
      message: `Reset ${deletedDates.length} date(s) successfully`,
      data: {
        deletedDates: deletedDates,
        count: deletedDates.length
      }
    });
    
  } catch (error) {
    console.error('Bulk delete dates error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete dates' 
    });
  }
};

// 📌 API 7: Get single index value for update
export const getIndexValue = async (req, res) => {
  try {
    const { date, index } = req.params;
    
    const result = await Result.findOne({ date });
    
    if (!result) {
      return res.json({
        success: true,
        data: {
          date: date,
          index: index,
          value: 'WAIT'
        }
      });
    }
    
    res.json({
      success: true,
      data: {
        date: result.date,
        index: index,
        value: result.numbers[index] || 'WAIT'
      }
    });
    
  } catch (error) {
    console.error('Get index error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch index value' 
    });
  }
};

// 📌 Keep existing functions below...
export const saveNumberAuto = saveNumber;
export const saveMultipleNumbersAuto = async (req, res) => {
  try {
    const { numbers } = req.body;
    const today = formatDate(new Date());
    
    if (!numbers || !Array.isArray(numbers)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Numbers array is required' 
      });
    }
    
    if (numbers.length > 4) {
      return res.status(400).json({ 
        success: false, 
        error: 'Maximum 4 numbers can be saved per day' 
      });
    }
    
    let result = await Result.findOne({ date: today });
    
    if (!result) {
      result = new Result({
        date: today,
        numbers: {
          index1: 'WAIT',
          index2: 'WAIT',
          index3: 'WAIT',
          index4: 'WAIT'
        }
      });
    }
    
    const availableIndices = [];
    ['index1', 'index2', 'index3', 'index4'].forEach(index => {
      if (result.numbers[index] === 'WAIT') {
        availableIndices.push(index);
      }
    });
    
    if (availableIndices.length < numbers.length) {
      return res.status(400).json({ 
        success: false, 
        error: `Only ${availableIndices.length} slots available` 
      });
    }
    
    const savedInfo = [];
    for (let i = 0; i < numbers.length; i++) {
      const index = availableIndices[i];
      result.numbers[index] = numbers[i];
      savedInfo.push({ index, number: numbers[i] });
    }
    
    result.updatedAt = new Date();
    await result.save();
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      message: `${numbers.length} number(s) saved successfully`,
      data: {
        date: result.date,
        savedInfo: savedInfo,
        numbers: result.numbers,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Multiple save error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to save numbers' 
    });
  }
};

export const resetNumbers = async (req, res) => {
  try {
    const { index } = req.body;
    const today = formatDate(new Date());
    
    let result = await Result.findOne({ date: today });
    
    if (!result) {
      return res.status(404).json({ 
        success: false, 
        error: 'No data for today' 
      });
    }
    
    if (index) {
      if (!['index1', 'index2', 'index3', 'index4'].includes(index)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Invalid index' 
        });
      }
      result.numbers[index] = 'WAIT';
    } else {
      result.numbers = {
        index1: 'WAIT',
        index2: 'WAIT',
        index3: 'WAIT',
        index4: 'WAIT'
      };
    }
    
    result.updatedAt = new Date();
    await result.save();
    
    res.json({
      success: true,
      message: index ? `${index} reset successfully` : 'All numbers reset successfully',
      data: {
        date: result.date,
        numbers: result.numbers,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Reset error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to reset numbers' 
    });
  }
};

export const getTodayNumbers = async (req, res) => {
  try {
    const today = formatDate(new Date());
    const result = await getOrCreateTodayResult(today);
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      data: {
        date: result.date,
        numbers: result.numbers,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Get today error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch today\'s numbers' 
    });
  }
};

export const getYesterdayNumbers = async (req, res) => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = formatDate(yesterday);
    
    const result = await Result.findOne({ date: yesterdayStr });
    
    if (!result) {
      return res.json({
        success: true,
        data: {
          date: yesterdayStr,
          numbers: {
            index1: 'WAIT',
            index2: 'WAIT',
            index3: 'WAIT',
            index4: 'WAIT'
          },
          savedCount: 0,
          isComplete: false,
          message: 'No data for yesterday'
        }
      });
    }
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      data: {
        date: result.date,
        numbers: result.numbers,
        savedCount: savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Get yesterday error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch yesterday\'s numbers' 
    });
  }
};

export const getAllHistory = async (req, res) => {
  try {
    const { startDate, endDate, limit = 100 } = req.query;
    
    let query = {};
    
    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate };
    } else if (startDate) {
      query.date = { $gte: startDate };
    } else if (endDate) {
      query.date = { $lte: endDate };
    }
    
    const results = await Result.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));
    
    const history = results.map(result => {
      const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
      return {
        date: result.date,
        numbers: result.numbers,
        savedCount: savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      };
    });
    
    res.json({
      success: true,
      count: history.length,
      data: history
    });
    
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch history' 
    });
  }
};

export const getNumbersByDate = async (req, res) => {
  try {
    const { date } = req.params;
    
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid date format. Use YYYY-MM-DD' 
      });
    }
    
    const result = await Result.findOne({ date });
    
    if (!result) {
      return res.json({
        success: true,
        data: {
          date,
          numbers: {
            index1: 'WAIT',
            index2: 'WAIT',
            index3: 'WAIT',
            index4: 'WAIT'
          },
          savedCount: 0,
          isComplete: false,
          message: 'No data for this date'
        }
      });
    }
    
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      data: {
        date: result.date,
        numbers: result.numbers,
        savedCount: savedCount,
        isComplete: savedCount === 4,
        updatedAt: result.updatedAt
      }
    });
    
  } catch (error) {
    console.error('Get by date error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch numbers' 
    });
  }
};

export const getNextAvailableIndex = async (req, res) => {
  try {
    const today = formatDate(new Date());
    const result = await getOrCreateTodayResult(today);
    
    const nextIndex = findNextAvailableIndex(result.numbers);
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      data: {
        date: today,
        nextAvailableIndex: nextIndex,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
        isComplete: savedCount === 4,
        canSaveMore: nextIndex !== null
      }
    });
    
  } catch (error) {
    console.error('Get next index error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch next available index' 
    });
  }
};