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
  
  return null; // All indices are filled
};

// 📌 API 1: Save number automatically to next available index
export const saveNumberAuto = async (req, res) => {
  try {
    const { number } = req.body;
    const today = formatDate(new Date());
    
    // Validation
    if (!number) {
      return res.status(400).json({ 
        success: false, 
        error: 'Number is required' 
      });
    }
    
    // Get or create today's result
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
    
    // Find next available index
    const nextIndex = findNextAvailableIndex(result.numbers);
    
    if (!nextIndex) {
      return res.status(400).json({ 
        success: false, 
        error: 'All 4 numbers for today are already saved. Cannot add more.' 
      });
    }
    
    // Save number to the available index
    result.numbers[nextIndex] = number;
    result.updatedAt = new Date();
    await result.save();
    
    // Count how many numbers are saved
    const savedCount = Object.values(result.numbers).filter(v => v !== 'WAIT').length;
    
    res.json({
      success: true,
      message: `Number saved at ${nextIndex}`,
      data: {
        date: result.date,
        savedIndex: nextIndex,
        numbers: result.numbers,
        savedCount: savedCount,
        remainingSlots: 4 - savedCount,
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

// 📌 API 2: Save multiple numbers at once (auto-fill sequentially)
export const saveMultipleNumbersAuto = async (req, res) => {
  try {
    const { numbers } = req.body;
    const today = formatDate(new Date());
    
    // Validation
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
    
    // Get or create today's result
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
    
    // Get currently filled indices
    const filledIndices = [];
    const availableIndices = [];
    
    ['index1', 'index2', 'index3', 'index4'].forEach(index => {
      if (result.numbers[index] === 'WAIT') {
        availableIndices.push(index);
      } else {
        filledIndices.push(index);
      }
    });
    
    // Check if enough slots available
    if (availableIndices.length < numbers.length) {
      return res.status(400).json({ 
        success: false, 
        error: `Only ${availableIndices.length} slots available. Cannot save ${numbers.length} numbers.` 
      });
    }
    
    // Save numbers sequentially to available indices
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

// 📌 API 3: Reset today's numbers (clear all or specific index)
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
      // Reset specific index
      if (!['index1', 'index2', 'index3', 'index4'].includes(index)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Invalid index. Use index1, index2, index3, or index4' 
        });
      }
      result.numbers[index] = 'WAIT';
    } else {
      // Reset all indices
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

// 📌 Get today's numbers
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

// 📌 Get yesterday's numbers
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

// 📌 Get all historical data (date wise)
export const getAllHistory = async (req, res) => {
  try {
    const { startDate, endDate, limit = 30 } = req.query;
    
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
    
    // Format the response with saved count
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

// 📌 Get numbers by specific date
export const getNumbersByDate = async (req, res) => {
  try {
    const { date } = req.params;
    
    // Validate date format (YYYY-MM-DD)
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

// 📌 Get next available index info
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