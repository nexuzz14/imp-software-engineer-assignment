import { Context } from 'hono';

export interface AuthContext extends Context {
  get(key: 'userId'): number;
  get(key: 'email'): string;
}
