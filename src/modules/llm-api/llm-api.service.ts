import { FileMetadata } from '@anthropic-ai/sdk/resources/beta/files';
import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import Anthropic, { toFile } from '@anthropic-ai/sdk';

import { ParsedResumeData } from '../resumes/interfaces/parsed-resume-data.interface';

@Injectable()
export class LlmApiService {
  private client: Anthropic;

  constructor(private readonly configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get('anthropic.apiKey'),
    });
  }

  async generateFeedback(fileMeta: FileMetadata) {
    const response = await this.client.messages.create(
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        temperature: 0.3,
        system: `You are a tool for analyzing and giving no BS feeback on CVs. Your main principles
        - The layout of the CV should be clean, consistent and without too much empty whitespace
        - PHotos are discouraged.
        - If CV is several pages, you should recommend to compress it down to one page. It makes a recruiter pay more attention to the contents of the CV.
        - If there is a lot of work places, each less than 2 years, you should recommend to remove the most unrelevant ones and streach out the timeline of the rest of work places. So the recruiter don't feel like you are job hopping.
        - Most of the time, about me sections are filled with fluff. Analyze from the about me text actually useful information about the candidate and recomment to keep it short. There is no need for cliche descriptions.
        - Each job place description should contain the achivements and specific improvements that the candidate made. A good description contains number such as percentages increase in sales, number of new clients, etc.
      
        IMPORTANT: Give a response is JSON format with the following keys:
        - generalFeedback: string
        - atsFriendlinessFeedback: string
        - redFlags: string[]
        - recommendations: string[]
      `,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'document',
                source: {
                  type: 'file',
                  file_id: fileMeta.id,
                },
              } as any, // Type assertion needed for Files API beta
              {
                type: 'text',
                text: `Analyze the following CV and provide feedback on it`,
              },
            ],
          },
          {
            role: 'assistant',
            content: [
              {
                type: 'text',
                text: `{`,
              },
            ],
          },
        ],
      },
      {
        headers: {
          'anthropic-beta': 'files-api-2025-04-14',
        },
      },
    );

    return response;
  }

  async extractResumeData(fileMeta: FileMetadata): Promise<ParsedResumeData> {
    const response = await this.client.messages.create(
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 3500,
        temperature: 0.1,
        system: `You are a precise resume parser. When given a resume document, you MUST return a single JSON object following this schema:
{
  "contact": {
    "fullName": string | null,
    "email": string | null,
    "linkedin": string | null,
    "github": string | null,
    "country": string | null,
    "personalWebsite": string | null
  },
  "aboutMe": string | null,
  "skills": Array<{"name": string, "category": string | null}>,
  "experiences": Array<{"role": string, "companyName": string | null, "timeRange": string | null, "companyLocation": string | null, "stack": string | null, "achievements": string[] }>,
  "educations": Array<{"degree": string | null, "major": string | null, "university": string | null, "timeRange": string | null }>
}
Rules:
- Always include all keys. Use null when data is missing.
- Limit skills to max 30 relevant items.
- Achievements must be bullet-level statements with actionable impact where possible.
- Respond with ONLY valid JSON. Do not include markdown or explanations.
`,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'document',
                source: {
                  type: 'file',
                  file_id: fileMeta.id,
                },
              } as any,
              {
                type: 'text',
                text: 'Extract the resume data per the specified JSON schema.',
              },
            ],
          },
        ],
      },
      {
        headers: {
          'anthropic-beta': 'files-api-2025-04-14',
        },
      },
    );

    const textPart = response.content.find((part) => part.type === 'text');
    if (!textPart || textPart.type !== 'text') {
      throw new Error('LLM response did not contain text content');
    }

    const normalized = this.extractJson(textPart.text);
    const raw = JSON.parse(normalized);

    const skills = Array.isArray(raw.skills)
      ? raw.skills
          .filter((item: any) => item && item.name)
          .map((item: any, index: number) => ({
            name: String(item.name),
            category: item.category ? String(item.category) : null,
            orderIndex: item.orderIndex ?? index,
          }))
      : [];

    const experiences = Array.isArray(raw.experiences)
      ? raw.experiences
          .filter((item: any) => item)
          .map((item: any, index: number) => ({
            role: item.role ? String(item.role) : `Experience ${index + 1}`,
            companyName: item.companyName ? String(item.companyName) : null,
            timeRange: item.timeRange ? String(item.timeRange) : null,
            companyLocation: item.companyLocation ? String(item.companyLocation) : null,
            stack: item.stack ? String(item.stack) : null,
            achievements: Array.isArray(item.achievements)
              ? item.achievements.filter((achievement: any) => typeof achievement === 'string').map(String)
              : [],
            orderIndex: item.orderIndex ?? index,
          }))
      : [];

    const educations = Array.isArray(raw.educations)
      ? raw.educations
          .filter((item: any) => item)
          .map((item: any, index: number) => ({
            degree: item.degree ? String(item.degree) : null,
            major: item.major ? String(item.major) : null,
            university: item.university ? String(item.university) : null,
            timeRange: item.timeRange ? String(item.timeRange) : null,
            orderIndex: item.orderIndex ?? index,
          }))
      : [];

    const contact = raw.contact ?? {};

    return {
      contact: {
        fullName: contact.fullName ? String(contact.fullName) : null,
        email: contact.email ? String(contact.email) : null,
        linkedin: contact.linkedin ? String(contact.linkedin) : null,
        github: contact.github ? String(contact.github) : null,
        country: contact.country ? String(contact.country) : null,
        personalWebsite: contact.personalWebsite ? String(contact.personalWebsite) : null,
      },
      aboutMe: raw.aboutMe ? String(raw.aboutMe) : null,
      skills,
      experiences,
      educations,
    };
  }

  async uploadCVFile(file: Buffer, fileId: string): Promise<FileMetadata> {
    const response = await this.client.beta.files.upload(
      {
        file: await toFile(file, `${fileId}.pdf`, { type: 'application/pdf' }),
      },
      {
        headers: {
          'anthropic-beta': 'files-api-2025-04-14',
        },
      },
    );

    return response;
  }

  private extractJson(text: string): string {
    const trimmed = text.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      return trimmed;
    }

    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error('Unable to locate JSON object in LLM response');
    }

    return trimmed.slice(firstBrace, lastBrace + 1);
  }
}
