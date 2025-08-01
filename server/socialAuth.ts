import passport from "passport";
import session from "express-session";
import { Strategy as FacebookStrategy } from "passport-facebook";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as KakaoStrategy } from "passport-kakao";
import { Strategy as NaverStrategy } from "passport-naver";
import type { Express } from "express";
import { storage } from "./storage";

// 소셜 로그인 설정
export async function setupSocialAuth(app: Express) {
  // 세션 설정 (소셜 로그인용)
  app.use(session({
    secret: process.env.SESSION_SECRET || 'cruise-market-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // HTTPS가 아닌 환경에서는 false
      maxAge: 24 * 60 * 60 * 1000, // 24시간
    },
  }));

  // Passport 초기화
  app.use(passport.initialize());
  app.use(passport.session());

  // 세션에 사용자 ID 저장
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // 세션에서 사용자 정보 복원
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
  // Facebook 로그인 설정
  if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    passport.use(new FacebookStrategy({
      clientID: process.env.FACEBOOK_APP_ID,
      clientSecret: process.env.FACEBOOK_APP_SECRET,
      callbackURL: "/auth/facebook/callback",
      profileFields: ['id', 'emails', 'name', 'picture']
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const firstName = profile.name?.givenName;
        const lastName = profile.name?.familyName;
        const profileImageUrl = profile.photos?.[0]?.value;

        if (!email) {
          return done(new Error('Facebook 계정에서 이메일을 가져올 수 없습니다.'));
        }

        // 기존 사용자 확인 또는 새로 생성
        const user = await storage.upsertUser({
          id: `facebook_${profile.id}`,
          email,
          firstName,
          lastName,
          profileImageUrl,
        });

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }));
  }

  // Google 로그인 설정
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback"
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const firstName = profile.name?.givenName;
        const lastName = profile.name?.familyName;
        const profileImageUrl = profile.photos?.[0]?.value;

        if (!email) {
          return done(new Error('Google 계정에서 이메일을 가져올 수 없습니다.'));
        }

        const user = await storage.upsertUser({
          id: `google_${profile.id}`,
          email,
          firstName,
          lastName,
          profileImageUrl,
        });

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }));
  }

  // Kakao 로그인 설정
  if (process.env.KAKAO_CLIENT_ID) {
    passport.use(new KakaoStrategy({
      clientID: process.env.KAKAO_CLIENT_ID,
      callbackURL: "/auth/kakao/callback"
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const kakaoAccount = profile._json.kakao_account;
        const email = kakaoAccount?.email;
        const nickname = profile.displayName || kakaoAccount?.profile?.nickname;
        const profileImageUrl = kakaoAccount?.profile?.profile_image_url;

        if (!email) {
          return done(new Error('카카오 계정에서 이메일을 가져올 수 없습니다.'));
        }

        const user = await storage.upsertUser({
          id: `kakao_${profile.id}`,
          email,
          firstName: nickname,
          lastName: '',
          profileImageUrl,
        });

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }));
  }

  // Naver 로그인 설정
  if (process.env.NAVER_CLIENT_ID && process.env.NAVER_CLIENT_SECRET) {
    passport.use(new NaverStrategy({
      clientID: process.env.NAVER_CLIENT_ID,
      clientSecret: process.env.NAVER_CLIENT_SECRET,
      callbackURL: "/auth/naver/callback"
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const nickname = profile.displayName;
        const profileImageUrl = profile.photos?.[0]?.value;

        if (!email) {
          return done(new Error('네이버 계정에서 이메일을 가져올 수 없습니다.'));
        }

        const user = await storage.upsertUser({
          id: `naver_${profile.id}`,
          email,
          firstName: nickname,
          lastName: '',
          profileImageUrl,
        });

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }));
  }

  // 소셜 로그인 라우트 설정
  // Facebook
  app.get('/auth/facebook', passport.authenticate('facebook', {
    scope: ['email']
  }));
  
  app.get('/auth/facebook/callback',
    passport.authenticate('facebook', { failureRedirect: '/?error=facebook_login_failed' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  // Google
  app.get('/auth/google', passport.authenticate('google', {
    scope: ['profile', 'email']
  }));
  
  app.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: '/?error=google_login_failed' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  // Kakao
  app.get('/auth/kakao', passport.authenticate('kakao'));
  
  app.get('/auth/kakao/callback',
    passport.authenticate('kakao', { failureRedirect: '/?error=kakao_login_failed' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  // Naver
  app.get('/auth/naver', passport.authenticate('naver'));
  
  app.get('/auth/naver/callback',
    passport.authenticate('naver', { failureRedirect: '/?error=naver_login_failed' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  // 로그아웃
  app.get('/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error('Logout error:', err);
      }
      req.session.destroy((err) => {
        if (err) {
          console.error('Session destroy error:', err);
        }
        res.redirect('/');
      });
    });
  });
}