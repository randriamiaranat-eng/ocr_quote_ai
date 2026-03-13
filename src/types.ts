export interface MatchData {
  id: string;
  match_: number;
  equipe_dom: string;
  equipe_ext: string;
  quote_1: string;
  quote_X: string;
  quote_2: string;
  confidence: number;
  sourceImageId: string;
}

export interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  error?: string;
}
