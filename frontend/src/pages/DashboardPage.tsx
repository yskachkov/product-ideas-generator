import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { useAuthStore } from '../stores/authStore';
import type { ProductIdea } from '../types';
import { CATEGORIES } from '../types';

export default function DashboardPage() {
  const { signOut } = useAuthStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const queryClient = useQueryClient();

  // Query for filtered ideas
  const { data: ideas, isLoading, error } = useQuery<ProductIdea[]>({
    queryKey: ['ideas', selectedCategory],
    queryFn: async () => {
      const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
      const response = await apiClient.get('/ideas', { params });
      return response.data;
    },
  });

  // Query for all ideas to check if any exist (for better messaging)
  const { data: allIdeas } = useQuery<ProductIdea[]>({
    queryKey: ['ideas', 'all'],
    queryFn: async () => {
      const response = await apiClient.get('/ideas');
      return response.data;
    },
  });

  const [jobId, setJobId] = useState<string | null>(null);
  const [jobProgress, setJobProgress] = useState<any>(null);
  const [pollingInterval, setPollingInterval] = useState<number | null>(null);

  const generateIdeasMutation = useMutation({
    mutationFn: async () => {
      const params = selectedCategory !== 'all' ? { category: selectedCategory } : {};
      const response = await apiClient.post('/ideas/generate', {}, { params });
      return response.data;
    },
    onSuccess: (data) => {
      if (data.jobId) {
        setJobId(data.jobId);
        // Start polling for job status
        startPolling(data.jobId);
      }
    },
  });

  const startPolling = (jobId: string) => {
    // Clear any existing interval
    if (pollingInterval) {
      clearInterval(pollingInterval);
    }

    let lastGeneratedCount = 0;

    // Poll every 2 seconds
    const interval = setInterval(async () => {
      try {
        const response = await apiClient.get(`/ideas/generate/status/${jobId}`);
        const status = response.data;

        setJobProgress(status.progress);

        // Refresh ideas list when new ideas are generated
        if (status.progress?.generatedIdeas && status.progress.generatedIdeas > lastGeneratedCount) {
          lastGeneratedCount = status.progress.generatedIdeas;
          queryClient.invalidateQueries({ queryKey: ['ideas'] });
        }

        if (status.status === 'completed') {
          clearInterval(interval);
          setPollingInterval(null);
          // Final refresh of ideas list
          queryClient.invalidateQueries({ queryKey: ['ideas'] });
          // Clear job state after 3 seconds
          setTimeout(() => {
            setJobId(null);
            setJobProgress(null);
          }, 3000);
        } else if (status.status === 'failed') {
          clearInterval(interval);
          setPollingInterval(null);
          // Show error state for 5 seconds
          setTimeout(() => {
            setJobId(null);
            setJobProgress(null);
          }, 5000);
        }
      } catch (error) {
        console.error('Error polling job status:', error);
      }
    }, 2000);

    setPollingInterval(interval);
  };

  // Reset mutation state when category changes
  useEffect(() => {
    generateIdeasMutation.reset();
    // Clear polling if active
    if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
    setJobId(null);
    setJobProgress(null);
  }, [selectedCategory]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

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
                to="/subscription"
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Email Preferences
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Ideas</h1>
          <p className="text-gray-600">
            AI-generated product ideas from Reddit discussions
          </p>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="block w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Ideas List */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="text-lg text-gray-600">Loading ideas...</div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-md">
            Error loading ideas. Please try again later.
          </div>
        )}

        {ideas && ideas.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            {allIdeas && allIdeas.length > 0 && selectedCategory !== 'all' ? (
              <>
                <p className="text-gray-600 mb-2">
                  No ideas found in the <span className="font-semibold">{selectedCategory}</span> category.
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Try selecting "All Categories" to see all {allIdeas.length} available ideas,
                  or generate new ideas to potentially get more in this category.
                </p>
              </>
            ) : (
              <p className="text-gray-600 mb-6">
                No ideas found. Generate new ideas to get started!
              </p>
            )}

            {(generateIdeasMutation.isPending || jobId) ? (
              <div className="flex flex-col items-center gap-3">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>

                {jobProgress?.stage === 'fetching' && (
                  <>
                    <p className="text-sm text-gray-600 font-medium">
                      Fetching Reddit posts...
                    </p>
                    <p className="text-xs text-gray-500">
                      Finding fresh content to analyze
                    </p>
                  </>
                )}

                {jobProgress?.stage === 'generating' && (
                  <>
                    <p className="text-sm text-gray-600 font-medium">
                      Generating ideas: {jobProgress.generatedIdeas || 0}/{jobProgress.totalPosts || 0}
                    </p>
                    {jobProgress.totalPosts > 0 && (
                      <div className="w-64 bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                          style={{
                            width: `${((jobProgress.processedPosts || 0) / jobProgress.totalPosts) * 100}%`,
                          }}
                        ></div>
                      </div>
                    )}
                    <p className="text-xs text-gray-500">
                      Ideas are being added as they're ready - refresh to see new ones!
                    </p>
                  </>
                )}

                {jobProgress?.stage === 'completed' && (
                  <>
                    <p className="text-sm text-green-600 font-medium">
                      ✓ Generated {jobProgress.generatedIdeas} ideas successfully!
                    </p>
                    <p className="text-xs text-gray-500">
                      Refreshing list...
                    </p>
                  </>
                )}

                {!jobProgress && (
                  <>
                    <p className="text-sm text-gray-600">
                      Starting generation...
                    </p>
                    <p className="text-xs text-gray-500">
                      This process runs in the background
                    </p>
                  </>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => generateIdeasMutation.mutate()}
                  className="bg-primary-600 text-white px-6 py-3 rounded-md hover:bg-primary-700 font-medium transition"
                >
                  {selectedCategory !== 'all'
                    ? `Generate ${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Ideas`
                    : 'Generate New Ideas'}
                </button>
                <p className="text-xs text-gray-500 mt-3">
                  {selectedCategory !== 'all'
                    ? `Generate product ideas specifically in the ${selectedCategory} category`
                    : 'Fetch fresh content from Reddit and generate product ideas'}
                </p>
              </>
            )}

            {generateIdeasMutation.isSuccess && generateIdeasMutation.data && (
              <div className={`mt-4 p-4 rounded-md ${
                generateIdeasMutation.data.success
                  ? 'bg-green-50 text-green-700'
                  : 'bg-yellow-50 text-yellow-700'
              }`}>
                <p className="font-medium">{generateIdeasMutation.data.message}</p>
                {!generateIdeasMutation.data.success && generateIdeasMutation.data.errors && (
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer hover:underline">View error details</summary>
                    <pre className="mt-2 whitespace-pre-wrap text-xs bg-white p-2 rounded border">
                      {generateIdeasMutation.data.errors.join('\n')}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {generateIdeasMutation.isError && (
              <div className="mt-4 bg-red-50 text-red-700 p-4 rounded-md">
                <p className="font-medium">Failed to generate ideas</p>
                <p className="text-sm mt-1">
                  {(generateIdeasMutation.error as any)?.response?.data?.message ||
                   'Please try again later or contact support.'}
                </p>
              </div>
            )}
          </div>
        )}

        {ideas && ideas.length > 0 && (
          <>
            {/* Persistent generation progress indicator */}
            {jobId && jobProgress && jobProgress.stage === 'generating' && (
              <div className="mb-6 bg-blue-50 border-2 border-blue-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-start gap-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 flex-shrink-0 mt-1"></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-blue-900 font-semibold text-lg">
                        Generating More Ideas...
                      </h3>
                      <span className="text-blue-700 font-bold text-lg">
                        {jobProgress.generatedIdeas || 0}/{jobProgress.totalPosts || 0}
                      </span>
                    </div>
                    {jobProgress.totalPosts > 0 && (
                      <div className="w-full bg-blue-200 rounded-full h-3 mb-2">
                        <div
                          className="bg-blue-600 h-3 rounded-full transition-all duration-300 flex items-center justify-end px-2"
                          style={{
                            width: `${Math.max(5, ((jobProgress.processedPosts || 0) / jobProgress.totalPosts) * 100)}%`,
                          }}
                        >
                          <span className="text-xs text-white font-medium">
                            {Math.round(((jobProgress.processedPosts || 0) / jobProgress.totalPosts) * 100)}%
                          </span>
                        </div>
                      </div>
                    )}
                    <p className="text-sm text-blue-700">
                      New ideas are being generated and will appear below automatically.
                      {jobProgress.generatedIdeas > 0 && (
                        <span className="font-medium"> {jobProgress.generatedIdeas} new idea{jobProgress.generatedIdeas !== 1 ? 's' : ''} added so far!</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Completion message */}
            {jobId && jobProgress && jobProgress.stage === 'completed' && (
              <div className="mb-6 bg-green-50 border-2 border-green-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="text-green-600 text-2xl">✓</div>
                  <div>
                    <h3 className="text-green-900 font-semibold text-lg">
                      Generation Complete!
                    </h3>
                    <p className="text-sm text-green-700">
                      Successfully generated {jobProgress.generatedIdeas} new idea{jobProgress.generatedIdeas !== 1 ? 's' : ''}.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {ideas.map((idea) => (
              <div
                key={idea.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
              >
                {idea.isNew && (
                  <span className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded mb-2">
                    NEW
                  </span>
                )}
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {idea.name}
                </h3>
                <p className="text-gray-600 mb-4">{idea.pitch}</p>

                <div className="mb-3">
                  <span className="text-sm font-semibold text-gray-700">Pain Point:</span>
                  <p className="text-sm text-gray-600">{idea.painPoint}</p>
                </div>

                {idea.targetAudience && (
                  <div className="mb-3">
                    <span className="text-sm font-semibold text-gray-700">Target:</span>
                    <p className="text-sm text-gray-600">{idea.targetAudience}</p>
                  </div>
                )}

                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div>
                    <span className="text-xs text-gray-500">Score</span>
                    <div className="text-2xl font-bold text-primary-600">
                      {idea.score}/100
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded mb-1">
                      {idea.category}
                    </span>
                    {idea.sourceUrl && (
                      <a
                        href={idea.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-xs text-primary-600 hover:underline"
                      >
                        Source: r/{idea.source}
                      </a>
                    )}
                    {!idea.sourceUrl && (
                      <div className="text-xs text-gray-500">
                        r/{idea.source}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
