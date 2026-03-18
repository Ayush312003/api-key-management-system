/**
 * @desc    Get mock protected data
 * @route   GET /api/v1/data
 * @access  Private (Requires valid API Key)
 */
exports.getProtectedData = (req, res, next) => {
  // Since we passed through authMiddleware (protectWithApiKey), 
  // req.user and req.apiKey are available here.
  
  res.status(200).json({
    success: true,
    data: {
      message: 'This is protected data that requires a valid API key.',
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email
      },
      apiKeyUsed: {
        id: req.apiKey._id,
        name: req.apiKey.name
      },
      timestamp: new Date().toISOString()
    }
  });
};
