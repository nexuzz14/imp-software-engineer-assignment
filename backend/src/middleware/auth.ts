import { Context, Next } from 'hono';
import { verifyToken } from '../utils/jwt';

export const authMiddleware = async (c: Context, next: Next) => {
    try {
        const authHeader = c.req.header('Authorization');

        if (!authHeader || !authHeader.startsWith('Bearer')) {
            return c.json({ error: 'Unauthorized - No token provided'}, 401);
        }

        const token = authHeader.substring(7);
        const decoded = verifyToken(token);

        c.set('userId', decoded.userId);
        c.set('email', decoded.email);

        await next();
    } catch (error) {
        console.error(error);
        return c.json({ error: 'Unauthorized - Invalid token' }, 401);
    }
};