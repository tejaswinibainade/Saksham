require('dotenv').config();

async function authenticate(req, res, next) {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is required.',
      });
    }

    const token = authorization.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(500).json({
        success: false,
        message: 'Supabase configuration is incomplete.',
      });
    }

    const response = await fetch(
      `${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`,
      {
        method: 'GET',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.',
      });
    }

    const supabaseUser = await response.json();

    if (!supabaseUser.id || !supabaseUser.phone) {
      return res.status(401).json({
        success: false,
        message: 'A valid phone-authenticated account is required.',
      });
    }

    req.supabaseUser = supabaseUser;

    next();
  } catch (error) {
    console.error('Authentication error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify authentication.',
    });
  }
}

module.exports = authenticate;