import express from 'express';
import { requireAuth } from '../middleware/auth';
import prisma from '../lib/prisma';

import { supabase } from '../lib/supabase';

const router = express.Router();

// Mock login or Supabase authentication endpoint
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      res.status(401).json({ error: error.message });
      return;
    }
    
    res.json(data);
  } catch (err: any) {
    console.error('Login failed:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
