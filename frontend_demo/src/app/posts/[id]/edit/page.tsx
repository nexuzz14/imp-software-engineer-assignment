'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Post } from '@/types';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

interface PostDetailResponse {
  post: Post;
}

export default function EditPostPage() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const params = useParams(); 
  const postId = params.id;   
  const { user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please sign in to edit posts');
      router.push('/signin');
      return;
    }
    if (!postId) return; 
    fetchPost();
  }, [postId, isAuthenticated]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const { data } = await api.get<PostDetailResponse>(`/posts/${postId}`);
      
      if (user?.id !== data.post.author.id) {
        toast.error('You can only edit your own posts');
        router.push(`/posts/${postId}`);
        return;
      }

      setFormData({
        title: data.post.title,
        content: data.post.content,
      });
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to fetch post');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('All fields are required');
      return;
    }

    try {
      setSaving(true);
      await api.put(`/posts/${postId}`, formData);
      
      toast.success('Post updated successfully!');
      router.push(`/posts/${postId}`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
  <h1 className="text-4xl font-bold mb-2 text-gray-900">Edit Post</h1>
  <p className="text-gray-600 mb-8">Update your post content below</p>

  <div className="card bg-white shadow-md rounded-lg overflow-hidden">
    <div className="card-body p-8">
      <form onSubmit={handleSubmit} className="space-y-6">

        <div className="form-control w-full">
          <label className="label">
            <span className="label-text font-semibold text-lg">Post Title</span>
          </label>
          <input
            type="text"
            placeholder="Enter post title"
            className="input input-bordered input-lg w-full"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            maxLength={255}
          />
          <span className="text-sm text-gray-500 mt-1">{formData.title.length}/255 characters</span>
        </div>

        <div className="form-control w-full">
          <label className="label">
            <span className="label-text font-semibold text-lg">Content</span>
          </label>
          <textarea
            placeholder="Write your post content here..."
            className="textarea textarea-bordered h-72 text-base leading-relaxed resize-none w-full"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          />
          <span className="text-sm text-gray-500 mt-1">{formData.content.length} characters</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <button
            type="submit"
            className="btn btn-primary flex-1 text-white hover:bg-primary-focus"
            disabled={saving}
          >
            {saving ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>💾 Save Changes</>
            )}
          </button>
          <button
            type="button"
            className="btn btn-error flex-1"
            onClick={() => router.push(`/posts/${postId}`)}
            disabled={saving}
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  </div>
</div>

  );
}
