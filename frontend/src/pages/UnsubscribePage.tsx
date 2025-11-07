import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../lib/api';

export default function UnsubscribePage() {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const unsubscribe = async () => {
      try {
        await apiClient.delete(`/subscriptions/${token}`);
        setStatus('success');
        setMessage('You have been successfully unsubscribed from email notifications.');
      } catch (error) {
        setStatus('error');
        setMessage('Failed to unsubscribe. The link may be invalid or expired.');
      }
    };

    if (token) {
      unsubscribe();
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <Link to="/" className="flex justify-center">
            <h1 className="text-3xl font-bold text-primary-600">IdeaGen</h1>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          {status === 'loading' && (
            <div>
              <div className="text-4xl mb-4">⏳</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Unsubscribing...
              </h2>
              <p className="text-gray-600">Please wait a moment.</p>
            </div>
          )}

          {status === 'success' && (
            <div>
              <div className="text-4xl mb-4">✅</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Unsubscribed
              </h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <Link
                to="/"
                className="inline-block bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
              >
                Return to Home
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div>
              <div className="text-4xl mb-4">❌</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Error
              </h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <Link
                to="/"
                className="inline-block bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
              >
                Return to Home
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
