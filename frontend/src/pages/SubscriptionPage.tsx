import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import { CATEGORIES } from '../types';

interface SubscriptionData {
  id?: string;
  categories: string[];
  active: boolean;
}

export default function SubscriptionPage() {
  const { signOut } = useAuthStore();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);

  const { data: subscription } = useQuery<SubscriptionData>({
    queryKey: ['subscription'],
    queryFn: async () => {
      const response = await apiClient.get('/subscriptions/me');
      return response.data;
    },
  });

  useEffect(() => {
    if (subscription) {
      setSelectedCategories(subscription.categories);
    }
  }, [subscription]);

  const subscribeMutation = useMutation({
    mutationFn: async (categories: string[]) => {
      if (subscription?.id) {
        // Update existing subscription
        return apiClient.patch('/subscriptions', { categories });
      } else {
        // Create new subscription
        return apiClient.post('/subscriptions', { categories });
      }
    },
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    },
  });

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    subscribeMutation.mutate(selectedCategories);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="text-2xl font-bold text-primary-600">
              IdeaGen
            </Link>
            <div className="flex items-center gap-4">
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Dashboard
              </Link>
              <button
                onClick={signOut}
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Email Preferences
          </h1>
          <p className="text-gray-600 mb-8">
            Choose which categories of product ideas you'd like to receive in your daily email digest.
          </p>

          {success && (
            <div className="bg-green-50 text-green-700 p-4 rounded-md mb-6">
              Subscription preferences updated successfully!
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-3 mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select categories
              </label>
              {CATEGORIES.map((category) => (
                <div key={category} className="flex items-center">
                  <input
                    type="checkbox"
                    id={category}
                    checked={selectedCategories.includes(category)}
                    onChange={() => handleCategoryToggle(category)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor={category}
                    className="ml-3 text-gray-700 cursor-pointer"
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </label>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={subscribeMutation.isPending || selectedCategories.length === 0}
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {subscribeMutation.isPending
                ? 'Saving...'
                : subscription?.id
                ? 'Update Subscription'
                : 'Subscribe to Daily Digest'}
            </button>
          </form>

          {subscription?.active && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm text-gray-500">
                You're currently subscribed to daily email digests. You can
                unsubscribe at any time using the link in the emails.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
