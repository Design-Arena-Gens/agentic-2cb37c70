declare module "pdf-parse" {
  export interface PDFParseOptions {
    data: Buffer | Uint8Array;
    password?: string;
    verbosity?: number;
  }

  export interface PDFTextPage {
    num: number;
    text: string;
  }

  export interface PDFTextResult {
    text: string;
    total: number;
    pages: PDFTextPage[];
  }

  export class PDFParse {
    constructor(options: PDFParseOptions);
    getText(params?: Record<string, unknown>): Promise<PDFTextResult>;
    destroy(): Promise<void>;
  }
}
