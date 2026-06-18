export interface GenerateRequest {
  topic: string;
  tone: number;
  hashtags: number;
  emojis: number;
  length: number;
  imageBase64?: string;
}

export interface GenerateResponse {
  post: string;
  hook: string;
  hashtags: string[];
  imageDropped?: boolean;
}
