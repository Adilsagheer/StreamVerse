const admin = require('firebase-admin');

// Middleware to verify Firebase ID token
const verifyFirebaseToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    
    if (!token) {
      console.log('❌ No token provided in request');
      return res.status(401).json({ error: 'No token provided' });
    }

    console.log('🔐 Verifying token...');
    console.log('Token (first 50 chars):', token.substring(0, 50) + '...');
    
    // Check if Firebase Admin is initialized
    if (admin.apps.length === 0) {
      console.error('❌ Firebase Admin is not initialized');
      return res.status(500).json({ 
        error: 'Server configuration error',
        details: 'Firebase Admin not initialized' 
      });
    }
    
    const decodedToken = await admin.auth().verifyIdToken(token);
    console.log('✅ Token verified successfully for user:', decodedToken.uid);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('❌ Error verifying token:', error.code || error.message);
    console.error('Full error:', error);
    return res.status(401).json({ 
      error: 'Unauthorized - Invalid token',
      details: error.code || error.message 
    });
  }
};

module.exports = verifyFirebaseToken;
