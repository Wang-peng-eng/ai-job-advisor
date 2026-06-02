declare module "pdf-parse" {
  function pdfParse(
    dataBuffer: Buffer,
    options?: {
      pagerender?: (pageData: unknown) => string;
      max?: number;
      version?: string;
    }
  ): Promise<{
    text: string;
    numpages: number;
    numrender: number;
    info: Record<string, unknown>;
    metadata: unknown;
    version: string;
  }>;

  export default pdfParse;
}
