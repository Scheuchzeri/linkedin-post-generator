import { useState } from 'react';
import PostForm from './components/PostForm';
import PostOutput from './components/PostOutput';
import { generatePost } from './api/generatePost';
import type { GenerateResponse, GenerateRequest } from './types';
import './App.css';

export default function App() {
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: GenerateRequest) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await generatePost(data);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app">
      <h1>LinkedIn Post Assistant</h1>
      <PostForm onSubmit={handleSubmit} loading={loading} />
      {error && <p className="error">{error}</p>}
      {result && <PostOutput result={result} />}
    </main>
  );
}
