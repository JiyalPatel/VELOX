import User from '../models/User.js';
import Link from '../models/Link.js';
import ClickEvent from '../models/ClickEvent.js';
import QRDesign from '../models/QRDesign.js';

/**
 * Return the currently authenticated user's profile.
 */
export function getCurrentUser(req, res) {
  const { _id, name, email, avatarUrl, createdAt } = req.user;

  res.status(200).json({
    status: 'success',
    user: {
      id: _id,
      name,
      email,
      avatarUrl,
      createdAt,
    },
  });
}

/**
 * Log out the current user, destroy the server-side session, and clear the session cookie.
 */
export function logout(req, res, next) {
  const isProduction = process.env.NODE_ENV === 'production';

  const clearAndRespond = () => {
    res.clearCookie('velox.sid', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
    });

    return res.status(200).json({
      status: 'success',
      message: 'Logged out successfully.',
    });
  };

  if (typeof req.logout !== 'function') {
    if (req.session) {
      return req.session.destroy((err) => {
        if (err) return next(err);
        return clearAndRespond();
      });
    }
    return clearAndRespond();
  }

  req.logout((logoutErr) => {
    if (logoutErr) {
      return next(logoutErr);
    }

    if (req.session) {
      return req.session.destroy((destroyErr) => {
        if (destroyErr) {
          return next(destroyErr);
        }
        return clearAndRespond();
      });
    }

    return clearAndRespond();
  });
}

/**
 * Permanently delete the authenticated user's account and all associated data.
 */
export async function deleteAccount(req, res, next) {
  const isProduction = process.env.NODE_ENV === 'production';

  try {
    const userId = req.user._id;
    const userLinks = await Link.find({ userId }).select('_id');
    const linkIds = userLinks.map((l) => l._id);

    await Promise.all([
      linkIds.length > 0 ? ClickEvent.deleteMany({ linkId: { $in: linkIds } }) : Promise.resolve(),
      QRDesign.deleteMany({ userId }),
      Link.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);

    const finishResponse = () => {
      res.clearCookie('velox.sid', {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
      });
      return res.status(200).json({
        status: 'success',
        message: 'Account and all associated data deleted permanently.',
      });
    };

    if (typeof req.logout === 'function') {
      return req.logout((logoutErr) => {
        if (logoutErr) return next(logoutErr);
        if (req.session) {
          return req.session.destroy((destroyErr) => {
            if (destroyErr) return next(destroyErr);
            return finishResponse();
          });
        }
        return finishResponse();
      });
    }

    return finishResponse();
  } catch (error) {
    return next(error);
  }
}
