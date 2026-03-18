const mongoose = require('mongoose');
const RequestLog = require('../models/RequestLog');
const ApiKey = require('../models/ApiKey');

/**
 * @desc    Get API usage summary (total requests, requests today)
 * @route   GET /api/v1/analytics/summary
 * @access  Private (Requires User JWT)
 */
exports.getSummary = async (req, res, next) => {
  try {
    // 1. Fetch all API keys belonging to the logged-in user
    const apiKeys = await ApiKey.find({ user: req.user._id }).select('_id');
    const apiKeyIds = apiKeys.map(key => key._id);

    if (apiKeyIds.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          totalRequests: 0,
          successfulRequests: 0,
          failedRequests: 0,
          rateLimitedRequests: 0,
          requestsToday: 0
        }
      });
    }

    // Determine the start of today (midnight) for the 'requests today' count
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // 2. Perform MongoDB Aggregation
    const summary = await RequestLog.aggregate([
      // First, filter logs belonging to any of the user's API keys
      {
        $match: { apiKeyId: { $in: apiKeyIds } }
      },
      // Next, group them all together (using _id: null)
      {
        $group: {
          _id: null,
          // Count total documents
          totalRequests: { $sum: 1 },
          // Count 2xx responses (success)
          successfulRequests: {
            $sum: {
              $cond: [
                { $and: [{ $gte: ['$statusCode', 200] }, { $lte: ['$statusCode', 299] }] },
                1,
                0
              ]
            }
          },
          // Count explicit rate-limited responses
          rateLimitedRequests: {
            $sum: { $cond: [{ $eq: ['$statusCode', 429] }, 1, 0] }
          },
          // Count 4xx/5xx responses excluding 429 (so you can track rate-limits separately)
          failedRequests: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ['$statusCode', 400] },
                    { $lte: ['$statusCode', 599] },
                    { $ne: ['$statusCode', 429] }
                  ]
                },
                1,
                0
              ]
            }
          },
          // Count documents where timestamp is today
          requestsToday: {
            $sum: {
              $cond: [{ $gte: ['$timestamp', startOfToday] }, 1, 0]
            }
          }
        }
      }
    ]);

    // Extract the aggregated object or provide defaults if no logs exist yet
    const result =
      summary.length > 0
        ? summary[0]
        : {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            rateLimitedRequests: 0,
            requestsToday: 0
          };
    delete result._id;

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Analytics Summary Error:', error);
    res.status(500).json({ success: false, error: 'Server Error building analytics summary' });
  }
};

/**
 * @desc    Get most used endpoints by this user's API keys
 * @route   GET /api/v1/analytics/top-endpoints
 * @access  Private (Requires User JWT)
 */
exports.getTopEndpoints = async (req, res, next) => {
  try {
    const apiKeys = await ApiKey.find({ user: req.user._id }).select('_id');
    const apiKeyIds = apiKeys.map(key => key._id);

    if (apiKeyIds.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    const topEndpoints = await RequestLog.aggregate([
      // 1. Match logs belonging to the user's keys
      {
        $match: { apiKeyId: { $in: apiKeyIds } }
      },
      // 2. Group by the endpoint string
      {
        $group: {
          _id: '$endpoint',
          count: { $sum: 1 } // Increment count for each matching document
        }
      },
      // 3. Sort by count, descending (highest counts first)
      {
        $sort: { count: -1 }
      },
      // 4. Limit to the top 10 most used endpoints
      {
        $limit: 10
      },
      // 5. Structure the output format
      {
        $project: {
          _id: 0,          // Hide the Mongoose/grouping ID field
          endpoint: '$_id', // Map the grouped _id value to 'endpoint'
          count: 1         // Include the count
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: topEndpoints
    });
  } catch (error) {
    console.error('Top Endpoints Error:', error);
    res.status(500).json({ success: false, error: 'Server Error building top endpoints' });
  }
};
