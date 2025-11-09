import { Injectable, Logger } from '@nestjs/common';
import { FileMetadata } from '@anthropic-ai/sdk/resources/beta/files';

import { LlmApiService } from '../llm-api/llm-api.service';
import { ParsedResumeData } from './interfaces/parsed-resume-data.interface';

@Injectable()
export class ResumeExtractionService {
  private readonly logger = new Logger(ResumeExtractionService.name);

  constructor(private readonly llmApiService: LlmApiService) {}

  async extract(fileMeta: FileMetadata | Record<string, unknown>): Promise<ParsedResumeData> {
    try {
      const normalized = fileMeta as FileMetadata;
      if (!normalized?.id) {
        throw new Error('Missing file metadata identifier');
      }

      return await this.llmApiService.extractResumeData(normalized);
    } catch (error) {
      this.logger.error('Failed to extract resume data via LLM', error as Error);

      return {};
    }
  }
}

