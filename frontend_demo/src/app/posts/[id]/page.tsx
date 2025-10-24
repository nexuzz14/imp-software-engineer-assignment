'use client';

import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Post } from '@/types';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface PostDetailResponse {
  post: Post;
}

export default function PostDetailPage() {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();
  const params = useParams(); // ambil params di client
  const { user, isAuthenticated } = useAuthStore();

  const postId = params.id;

  useEffect(() => {
    if (!postId) return;
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const { data } = await api.get<PostDetailResponse>(`/posts/${postId}`);
      setPost(data.post);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to fetch post');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      setDeleting(true);
      await api.delete(`/posts/${postId}`);
      toast.success('Post deleted successfully!');
      router.push('/');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete post');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (!post) {
    return <div>Post not found</div>;
  }

  const isAuthor = isAuthenticated && user?.id === post.author.id;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-4">
        <Link href="/" className="btn btn-ghost btn-sm">
          ← Back to Posts
        </Link>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="card-title text-3xl mb-4">{post.title}</h1>
          
          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            <div className="flex items-center gap-2">
              <div className="avatar placeholder">
                <div className="bg-neutral text-neutral-content rounded-full w-8">
                  <span className="text-xs">{post.author.name[0]}</span>
                </div>
              </div>
              <span>{post.author.name}</span>
            </div>
            <span>•</span>
            <span>{new Date(post.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}</span>
          </div>

          <div className="prose max-w-none">
            <p className="whitespace-pre-wrap">{post.content}</p>
          </div>

          {post.updatedAt !== post.createdAt && (
            <div className="text-sm text-gray-500 mt-4">
              Last updated: {new Date(post.updatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
          )}

          {isAuthor && (
            <div className="card-actions justify-end mt-6">
              <Link
                href={`/posts/${post.id}/edit`}
                className="btn btn-primary"
              >
                Edit Post
              </Link>
              <button
                onClick={handleDelete}
                className="btn btn-error"
                disabled={deleting}
              >
                {deleting ? <span className="loading loading-spinner"></span> : 'Delete Post'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}