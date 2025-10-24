'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function CreatePostPage() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please sign in to create a post');
      router.push('/signin');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content) {
      toast.error('All fields are required');
      return;
    }

    try {
      setLoading(true);
      await api.post('/posts', formData);
      
      toast.success('Post created successfully!');
      router.push('/');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
  <h1 className="text-4xl font-bold mb-2 text-gray-900">Create New Post</h1>
  <p className="text-gray-600 mb-8">Share your thoughts with the community</p>

  <div className="card bg-white shadow-md rounded-lg overflow-hidden">
    <div className="card-body p-8">
      <form onSubmit={handleSubmit} className="space-y-6">

        <div className="form-control w-full">
          <label className="label">
            <span className="label-text font-semibold text-lg">Post Title</span>
          </label>
          <input
            type="text"
            placeholder="Enter an engaging title..."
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
            placeholder="Write your post content here... Tell your story, share your ideas!"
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
            disabled={loading}
          >
            {loading ? (
              <span className="loading loading-spinner"></span>
            ) : (
              <>📝 Publish Post</>
            )}
          </button>
          <button
            type="button"
            className="btn btn-error flex-1"
            onClick={() => router.push('/')}
            disabled={loading}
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