'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Post, PostsResponse } from '@/types';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = async (pageNum: number) => {
    try {
      setLoading(true);
      const { data } = await api.get<PostsResponse>(`/posts?page=${pageNum}&limit=10`);
      setPosts(data.posts);
      setTotalPages(data.pagination.totalPages);
      setPage(pageNum);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(1);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">All Posts</h1>
        <Link href="/posts/create" className="btn btn-primary">
          Create New Post
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No posts yet. Create your first post!</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4">
            {posts.map((post) => (
              <div key={post.id} className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h2 className="card-title">{post.title}</h2>
                  <p className="text-gray-600">
                    {post.content.substring(0, 150)}
                    {post.content.length > 150 && '...'}
                  </p>
                  <div className="flex justify-between items-center mt-4">
                    <div className="text-sm text-gray-500">
                      By {post.author.name} • {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                    <Link href={`/posts/${post.id}`} className="btn btn-primary btn-sm">
                      Read More
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <div className="join">
                <button
                  className="join-item btn"
                  disabled={page === 1}
                  onClick={() => fetchPosts(page - 1)}
                >
                  «
                </button>
                <button className="join-item btn">Page {page} of {totalPages}</button>
                <button
                  className="join-item btn"
                  disabled={page === totalPages}
                  onClick={() => fetchPosts(page + 1)}
                >
                  »
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}