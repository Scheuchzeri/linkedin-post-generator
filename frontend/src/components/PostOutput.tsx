import { useState } from 'react';
import type { GenerateResponse } from '../types';

interface Props {
  result: GenerateResponse;
}

export default function PostOutput({ result }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.post);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareTwitter = () => {
    const url = `https://x.com/intent/post?text=${encodeURIComponent(result.post)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent('LinkedIn post draft');
    const body = encodeURIComponent(result.post);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="post-output">
      <div className="post-section">
        <h2>Your Post</h2>
        {result.imageDropped && (
          <p className="image-warning">
            Image could not be processed by the API gateway — post generated from text only.
          </p>
        )}
        <pre>{result.post}</pre>
      </div>

      <div className="post-section">
        <h3>Hook</h3>
        <p className="hook">{result.hook}</p>
      </div>

      <div className="post-section">
        <h3>Hashtags</h3>
        <p className="hashtags">
          {result.hashtags.map((tag) => `#${tag}`).join(' ')}
        </p>
      </div>

      <div className="post-actions">
        <button onClick={handleCopy}>
          {copied ? 'Copied!' : 'Copy Post'}
        </button>
        <button onClick={handleShareTwitter}>
          Share on X
        </button>
        <button onClick={handleShareEmail}>
          Share via Email
        </button>
      </div>
    </div>
  );
}
