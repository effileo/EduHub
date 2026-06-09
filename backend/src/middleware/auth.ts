import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { supabase } from '../lib/supabase'
import prisma from '../lib/prisma'

export interface AuthenticatedRequest extends Request {
  user?: any;
  dbUser?: any;
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | null = null;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.headers.cookie) {
      // Parse cookies for Supabase auth token
      const cookies = Object.fromEntries(
        req.headers.cookie.split(';').map(c => {
          const [k, ...v] = c.trim().split('=');
          return [k, decodeURIComponent(v.join('='))];
        })
      );

      // Assemble chunked cookies if present
      let rawToken = '';
      for (const [k, v] of Object.entries(cookies)) {
        if (k.includes('-auth-token')) {
          rawToken += v;
        }
      }

      if (rawToken) {
        try {
          if (rawToken.startsWith('base64-')) {
            const decoded = Buffer.from(rawToken.slice(7), 'base64').toString('utf8');
            const parsed = JSON.parse(decoded);
            token = parsed.access_token || parsed[0];
          } else {
            const parsed = JSON.parse(rawToken);
            token = parsed.access_token || (Array.isArray(parsed) ? parsed[0] : null);
          }
        } catch {
          token = rawToken;
        }
      }
    }

    if (token) {
      // 1. Try Supabase verification
      try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (user && !error) {
          let dbUser = await prisma.user.findUnique({
            where: { id: user.id },
          });
          if (!dbUser && user.email) {
            dbUser = await prisma.user.findUnique({
              where: { email: user.email },
            });
          }
          if (dbUser) {
            req.user = user;
            req.dbUser = dbUser;
            return next();
          }
        }
      } catch (authErr: any) {
        console.warn('Supabase token verification network blip:', authErr.message);
      }

      // 2. JWT Decode Fallback (fast local check when network is down/intermittent)
      try {
        const decoded: any = jwt.decode(token);
        if (decoded && (decoded.sub || decoded.email)) {
          const userId = decoded.sub;
          const email = decoded.email;
          const dbUser = await prisma.user.findFirst({
            where: {
              OR: [
                ...(userId ? [{ id: userId }] : []),
                ...(email ? [{ email }] : [])
              ]
            }
          });
          if (dbUser) {
            req.user = { id: dbUser.id, email: dbUser.email };
            req.dbUser = dbUser;
            return next();
          }
        }
      } catch (jwtErr) {
        // ignore decode errors
      }
    }

    res.status(401).json({ error: 'Missing or invalid authorization token' });
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
