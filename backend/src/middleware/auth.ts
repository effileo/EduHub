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

