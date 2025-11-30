export interface FileData {
  id: string;
  file: File;
  previewUrl: string;
  base64?: string;
  mimeType: string;
}

export enum AspectRatio {
  AUTO = 'auto',
  RATIO_3_4 = '3:4',
  RATIO_9_16 = '9:16',
  RATIO_4_3 = '4:3',
  RATIO_16_9 = '16:9',
  RATIO_1_1 = '1:1',
}

export interface GeneratedImage {
  id: string;
  url: string; // Blob URL
  prompt: string;
}

export interface GeneratedText {
  imageId: string;
  fileName: string;
  content: string;
}

export type PoseType = 'CANDID' | 'KAWAI' | 'PLAYFULL' | 'RELAX';

// Model Constants
export const MODEL_IMAGE = 'gemini-2.5-flash-image'; // nano banana
export const MODEL_TEXT = 'gemini-2.5-flash'; // flash preview