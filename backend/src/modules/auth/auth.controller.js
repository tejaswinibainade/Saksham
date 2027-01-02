const dbPromise = import('../../prisma/db.mjs').then(
  (module) => module.db
);

async function verifyToken(req, res) {
  try {
    const db = await dbPromise;

    const supabaseUser = req.supabaseUser;
    const supabaseUid = supabaseUser.id;
    const phoneNumber = supabaseUser.phone;
    const isVerified = Boolean(supabaseUser.phone_confirmed_at);

    const existingUser = await db.orm.public.User
      .where({ supabaseUid })
      .first();

    const phoneOwner = await db.orm.public.User
      .where({ phoneNumber })
      .first();

    if (phoneOwner && phoneOwner.supabaseUid !== supabaseUid) {
      return res.status(409).json({
        success: false,
        message: 'This phone number is already linked to another account.',
      });
    }

    let user;

    if (existingUser) {
      user = await db.orm.public.User
        .where({ supabaseUid })
        .updateFirst({
          phoneNumber,
          isVerified,
        });
    } else {
      user = await db.orm.public.User.create({
        phoneNumber,
        supabaseUid,
        isVerified,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      user,
    });

  } catch (error) {
    console.error('Verify token controller error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to complete authentication.',
    });
  }
}

async function getMe(req, res) {
  try {
    const db = await dbPromise;

    const user = await db.orm.public.User
      .where({ supabaseUid: req.supabaseUser.id })
      .first();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found. Please complete authentication first.',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });

  } catch (error) {
    console.error('Get current user error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve user information.',
    });
  }
}

async function selectRole(req, res) {
  try {
    const db = await dbPromise;

    const { role } = req.body;

    if (!['WORKER', 'EMPLOYER'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Please select either WORKER or EMPLOYER.',
      });
    }

    const supabaseUid = req.supabaseUser.id;

    const updatedUser = await db.orm.public.User
      .where({
        supabaseUid,
        role: null,
      })
      .updateFirst({ role });

    if (!updatedUser) {
      const existingUser = await db.orm.public.User
        .where({ supabaseUid })
        .first();

      if (!existingUser) {
        return res.status(404).json({
          success: false,
          message: 'User account not found.',
        });
      }

      return res.status(409).json({
        success: false,
        message: 'Your role has already been selected.',
        role: existingUser.role,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Role selected successfully.',
      user: updatedUser,
    });

  } catch (error) {
    console.error('Role selection error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to select your role.',
    });
  }
}

module.exports = {
  verifyToken,
  getMe,
  selectRole,
};