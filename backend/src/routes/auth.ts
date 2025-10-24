import { Hono } from 'hono';
import bcrypt from 'bcryptjs';
import { db } from '../db';
import { users } from '../db/schema';
import { generateToken } from '../utils/jwt';
import { z } from 'zod';
import { eq } from 'drizzle-orm';

const auth = new Hono();

const signUpSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(3),
});

const signInSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

auth.post('/signup', async (c) => {
    try {
        const body = await c.req.json();
        const { email, password, name } = signUpSchema.parse(body);
    
    const existingUser = await db.select().from(users).where(eq(users.email, email));

    if (existingUser.length > 0) {
        return c.json({ error: 'User already exists'}, 400);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [newUser] = await db.insert(users).values({
        email,
        password: hashedPassword,
        name,
    }).returning();

    const token = generateToken({
        userId: newUser.id,
        email: newUser.email,
    });

    return c.json({
        message: 'User created successfully',
        token,
        user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
        },
    }, 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return c.json({ error: 'Validation error', details: error.issues }, 400);
        }
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

auth.post('/signin', async (c) => {
    try {
        const body = await c.req.json();
        const { email, password } = signInSchema.parse(body);

        const [user] = await db.select().from(users).where(eq(users.email, email));

        if (!user) {
            return c.json({ error: 'Invalid credentials' }, 401);
        }

        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return c.json({ error: 'Invalid credentials' }, 401);
        }

        const token = generateToken({
            userId: user.id,
            email: user.email,
        });

        return c.json({
            message: 'Sign in successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return c.json({ error: 'Validation error', details: error.issues }, 400);
        }
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

auth.post('/signout', async (c) => {
    return c.json({ message: 'Sign out successful' });
});

export default auth;