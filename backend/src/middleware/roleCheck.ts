import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose'; // Added mongoose import for ID validation
import User from '../models/User';
import { dbConnect } from "../lib/mongodb";

export const requireRoles = (allowedRoles: string[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            await dbConnect();

            // 1. Header-ai edutthu clean (trim) seiyungal
            let userId = req.headers['x-user-id'] as string;
            if (userId) userId = userId.trim(); 

            // 2. Logging (Terminal-il check seiya)
            console.log(`Checking user: [${userId}]`);

            if (!userId || userId === "undefined") {
                return res.status(401).json({ error: 'User ID header missing' });
            }

            // 3. UPDATED VALIDATION: Check if it's a 24-character hex string
            const isValidId = /^[0-9a-fA-F]{24}$/.test(userId);
            if (!isValidId) {
                console.error(`Auth Error: Invalid ID format: ${userId}`);
                return res.status(400).json({ error: 'Invalid User ID format' });
            }

            const user = await User.findById(userId);
            
            if (!user) {
                return res.status(401).json({ error: 'User not found in database' });
            }

            if (!allowedRoles.includes(user.role)) {
                return res.status(403).json({ error: 'Forbidden: insufficient role' });
            }

            (req as any).user = user;
            next();
        } catch (err) {
            console.error('Role middleware error:', err);
            res.status(500).json({ error: 'Server error in role check' });
        }
    };
};