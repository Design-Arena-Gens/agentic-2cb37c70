declare module "mammoth" {
  type ExtractRawTextOptions = {
    buffer: Buffer;
  };

  type ExtractRawTextResult = {
    value: string;
    messages?: { type: string; message: string }[];
    warnings?: string[];
  };

  namespace mammoth {
    function extractRawText(
      options: ExtractRawTextOptions,
    ): Promise<ExtractRawTextResult>;
  }

  export default mammoth;
}
