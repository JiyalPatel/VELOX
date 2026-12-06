import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';

/**
 * Configure Passport Google OAuth 2.0 strategy and session serialization.
 */
export function configurePassport() {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/auth/google/callback';

  passport.serializeUser((user, done) => {
    done(null, user._id.toString());
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select('-__v');
      done(null, user || false);
    } catch (error) {
      done(error, null);
    }
  });

  if (!clientID || !clientSecret) {
    console.warn('[Auth] GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing. Google OAuth login is disabled until configured.');
    return false;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID,
        clientSecret,
        callbackURL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) {
            return done(new Error('Google account did not provide an email address.'), null);
          }

          const avatarUrl = profile.photos?.[0]?.value || '';
          const name = profile.displayName || email.split('@')[0];

          let user = await User.findOne({ googleId: profile.id });

          if (!user) {
            user = await User.findOne({ email });
            if (user) {
              user.googleId = profile.id;
              user.name = name;
              if (avatarUrl) user.avatarUrl = avatarUrl;
              await user.save();
            } else {
              user = await User.create({
                googleId: profile.id,
                name,
                email,
                avatarUrl,
              });
            }
          } else {
            let changed = false;
            if (user.name !== name) {
              user.name = name;
              changed = true;
            }
            if (avatarUrl && user.avatarUrl !== avatarUrl) {
              user.avatarUrl = avatarUrl;
              changed = true;
            }
            if (changed) {
              await user.save();
            }
          }

          // Never store Google access/refresh tokens unless required by a future feature.
          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );

  return true;
}

export function isGoogleOAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export default passport;
