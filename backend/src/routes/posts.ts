import { Hono } from 'hono';
import { db } from '../db';
import { posts, users} from '../db/schema';
import { authMiddleware } from '../middleware/auth';
import { AuthContext } from '../types/context';
import { z } from 'zod';
import { eq, desc, sql } from 'drizzle-orm';

const postsRouter = new Hono();

const createPostSchema = z.object({
    title: z.string().min(1).max(255),
    content: z.string().min(1),
});

const updatePostSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    content: z.string().min(1).optional(),
});

postsRouter.get('/', async (c) => {
    try {
        const page = parseInt(c.req.query('page') || '1');
        const limit = parseInt(c.req.query('limit') || '10');
        const offset = (page - 1) * limit;

        const allPosts = await db
            .select({
                id: posts.id,
                title: posts.title,
                content: posts.content,
                createdAt: posts.createdAt,
                updatedAt: posts.updatedAt,
                author: {
                    id: users.id,
                    name: users.name,
                    email: users.email,
                },
            })
            .from(posts)
            .leftJoin(users, eq(posts.authorId, users.id))
            .orderBy(desc(posts.createdAt))
            .limit(limit)
            .offset(offset);

        const [{ count }] = await db
            .select({ count: sql<number>`count(*)::int`})
            .from(posts);

        return c.json({
            posts: allPosts,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        });
    } catch (error) {
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

postsRouter.get('/:id', async (c) => {
    try {
        const id = parseInt(c.req.param('id'));

        const [post] = await db
            .select({
                id:posts.id,
                title:posts.title,
                content:posts.content,
                createdAt:posts.createdAt,
                updatedAt:posts.updatedAt,
                author:{
                    id:users.id,
                    name:users.name,
                    email:users.email,
                },
            })
            .from(posts)
            .leftJoin(users, eq(posts.authorId, users.id))
            .where(eq(posts.id, id));

        if (!post) {
            return c.json({ error: 'Post not found'}, 404);
        }

        return c.json({ post });
    } catch (error) {
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

postsRouter.post('/', authMiddleware, async (c: AuthContext) => {
    try {
        const userId = c.get('userId');
        const body = await c.req.json();
        const { title, content } = createPostSchema.parse(body);

        const [newPost] =  await db
            .insert(posts)
            .values({
                title,
                content,
                authorId: userId as number,
            })
            .returning();

        return c.json({
            message: 'Post created successfully',
            post: newPost,
        }, 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return c.json({ error: 'Validation error', details: error.issues }, 400);
        }
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

postsRouter.put('/:id', authMiddleware, async (c: AuthContext) => {
    try {
        const userId = c.get('userId');
        const id = parseInt(c.req.param('id'));
        const body = await c.req.json();
        const data = updatePostSchema.parse(body);

        const [existingPost] = await db
            .select()
            .from(posts)
            .where(eq(posts.id, id));
        
        if (!existingPost) {
            return c.json({ error: 'Post not found' }, 404);
        }

        if (existingPost.authorId !== userId) {
            return c.json({ error: 'Forbidden - You can only update your own posts' }, 403);
        }

        const [updatedPost] = await db
            .update(posts)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(posts.id, id))
            .returning();
        
        return c.json({
            message: 'Post updated successfully',
            post: updatedPost,
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return c.json({ error: 'Validation error', details: error.issues }, 400);
        }
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

postsRouter.delete('/:id', authMiddleware, async (c: AuthContext) => {
    try {
        const userId = c.get('userId');
        const id = parseInt(c.req.param('id'));

        const [existingPost] = await db
            .select()
            .from(posts)
            .where(eq(posts.id, id));

        if (!existingPost) {
            return c.json({ error: 'Post not found' }, 404);
        }

        if (existingPost.authorId !== userId) {
            return c.json({ error: 'Forbidden - You can only delete your own posts' }, 403);
        }

        await db.delete(posts).where(eq(posts.id, id));

        return c.json({
            message: 'Post deleted successfully',
        });
    } catch (error) {
        console.error(error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});

export default postsRouter;