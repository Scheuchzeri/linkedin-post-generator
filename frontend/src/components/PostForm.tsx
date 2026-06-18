import { useState, useRef } from 'react';
import type { GenerateRequest } from '../types';
import ScaleRegulator from './ScaleRegulator';

const TONE_LABELS: [string, string, string, string, string] = [
  'mumble-mumble-mumble',
  'well-since-you-ask',
  'professional',
  'reading-this-is-about-life-and-death',
  'religious-fanatic',
];

const HASHTAG_LABELS: [string, string, string, string, string] = [
  'None',
  'connaisseur',
  'i-am-a-fan-of-the-internet',
  'i-am-a-groupie-of-the-internet',
  'Its-2010-and-my-thirteenth-birthday-coincides-with-the-release-of-instagram',
];

const EMOJI_LABELS: [string, string, string, string, string] = [
  'None',
  '10%',
  '50%',
  '80%',
  '300%',
];

const LENGTH_LABELS: [string, string, string, string, string] = [
  '25 words',
  '50 words',
  '100 words',
  '200 words',
  '250 words',
];

interface Props {
  onSubmit: (data: GenerateRequest) => void;
  loading: boolean;
}

export default function PostForm({ onSubmit, loading }: Props) {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState(3);
  const [hashtags, setHashtags] = useState(2);
  const [emojis, setEmojis] = useState(1);
  const [length, setLength] = useState(3);
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [imageName, setImageName] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageBase64(reader.result as string);
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageBase64(undefined);
    setImageName(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) onSubmit({ topic, tone, hashtags, emojis, length, imageBase64 });
  };

  return (
    <form onSubmit={handleSubmit} className="post-form">
      <label htmlFor="topic">What do you want to post about?</label>
      <textarea
        id="topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="e.g. The importance of taking breaks during the workday"
        rows={4}
        disabled={loading}
      />

      <div className="regulators">
        <ScaleRegulator
          label="Tone"
          value={tone}
          onChange={setTone}
          scaleLabels={TONE_LABELS}
          disabled={loading}
        />
        <ScaleRegulator
          label="Hashtags"
          value={hashtags}
          onChange={setHashtags}
          scaleLabels={HASHTAG_LABELS}
          disabled={loading}
        />
        <ScaleRegulator
          label="Emojis"
          value={emojis}
          onChange={setEmojis}
          scaleLabels={EMOJI_LABELS}
          disabled={loading}
        />
        <ScaleRegulator
          label="Length"
          value={length}
          onChange={setLength}
          scaleLabels={LENGTH_LABELS}
          disabled={loading}
        />
      </div>

      <div className="image-upload">
        <input
          ref={fileInputRef}
          id="image-upload"
          type="file"
          accept="image/*"
          onChange={handleImage}
          disabled={loading}
          style={{ display: 'none' }}
        />
        {!imageBase64 ? (
          <button
            type="button"
            className="upload-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
          >
            + Add Image
          </button>
        ) : (
          <div className="image-preview">
            <img src={imageBase64} alt={imageName} />
            <div className="image-preview-info">
              <span>{imageName}</span>
              <button type="button" className="remove-image" onClick={handleRemoveImage}>
                Remove
              </button>
            </div>
          </div>
        )}
      </div>

      <button type="submit" disabled={loading || !topic.trim()}>
        {loading ? 'Generating…' : 'Generate Post'}
      </button>
    </form>
  );
}
