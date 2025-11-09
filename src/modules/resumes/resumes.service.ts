import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';

import { UploadedResume } from '../../common/entities/uploaded-resume.entity';
import { Resume, ResumeSourceType } from '../../common/entities/resume.entity';
import { ResumeExperience } from '../../common/entities/resume-experience.entity';
import { ResumeEducation } from '../../common/entities/resume-education.entity';
import { ResumeSkill } from '../../common/entities/resume-skill.entity';
import { S3Service } from '../s3/s3.service';
import { LlmApiService } from '../llm-api/llm-api.service';
import { ResumeExtractionService } from './resume-extraction.service';
import { CreateResumeDto } from './dto/create-resume.dto';
import { ResumeEducationDto, ResumeExperienceDto, ResumeSkillDto, UpdateResumeDto } from './dto/update-resume.dto';
import { SKILL_RECOMMENDATIONS } from './skill-recommendations';

@Injectable()
export class ResumesService {
  constructor(
    @InjectRepository(UploadedResume)
    private readonly uploadedResumeRepository: Repository<UploadedResume>,
    @InjectRepository(Resume)
    private readonly resumeRepository: Repository<Resume>,
    @InjectRepository(ResumeExperience)
    private readonly resumeExperienceRepository: Repository<ResumeExperience>,
    @InjectRepository(ResumeEducation)
    private readonly resumeEducationRepository: Repository<ResumeEducation>,
    @InjectRepository(ResumeSkill)
    private readonly resumeSkillRepository: Repository<ResumeSkill>,
    private readonly s3Service: S3Service,
    private readonly llmApiService: LlmApiService,
    private readonly resumeExtractionService: ResumeExtractionService,
  ) {}

  async listResumes(userId: string): Promise<Resume[]> {
    return this.resumeRepository.find({
      where: { userId },
      relations: ['skills', 'experiences', 'educations'],
      order: { createdAt: 'DESC' },
    });
  }

  async getResume(resumeId: string, userId: string): Promise<Resume> {
    const resume = await this.resumeRepository.findOne({
      where: { id: resumeId, userId },
      relations: ['skills', 'experiences', 'educations', 'uploadedResume'],
      order: {
        skills: {
          orderIndex: 'ASC',
        },
        experiences: {
          orderIndex: 'ASC',
        },
        educations: {
          orderIndex: 'ASC',
        },
      },
    });

    if (!resume) {
      throw new NotFoundException('Resume not found');
    }

    return resume;
  }

  async createResume(
    userId: string,
    dto: CreateResumeDto,
    sourceType: ResumeSourceType = ResumeSourceType.BUILDER,
  ): Promise<Resume> {
    const resume = this.resumeRepository.create({
      userId,
      name: dto.name,
      professionDomain: dto.professionDomain ?? null,
      professionRole: dto.professionRole ?? null,
      sourceType,
      lastCompletedStep: 0,
    });

    return this.resumeRepository.save(resume);
  }

  async importResume(userId: string, dto: CreateResumeDto, file: Express.Multer.File): Promise<Resume> {
    if (!file) {
      throw new BadRequestException('Resume file is required');
    }

    const uploadedResume = await this.uploadResumeFile(file, userId);

    const parsed = await this.resumeExtractionService.extract(uploadedResume.claudeFileMeta as any);
    const parsedData = parsed ? (JSON.parse(JSON.stringify(parsed)) as Record<string, unknown>) : null;

    const resume = this.resumeRepository.create({
      userId,
      name: dto.name,
      professionDomain: dto.professionDomain ?? null,
      professionRole: dto.professionRole ?? null,
      sourceType: ResumeSourceType.IMPORTED,
      uploadedResumeId: uploadedResume.id,
      fullName: parsed.contact?.fullName ?? null,
      email: parsed.contact?.email ?? null,
      linkedin: parsed.contact?.linkedin ?? null,
      github: parsed.contact?.github ?? null,
      country: parsed.contact?.country ?? null,
      personalWebsite: parsed.contact?.personalWebsite ?? null,
      aboutMe: parsed.aboutMe ?? null,
      parsedData: parsedData,
      lastCompletedStep: 1,
    });

    const saved: Resume = await this.resumeRepository.save(resume);

    if (parsed.skills?.length) {
      await this.replaceSkills(
        saved.id,
        parsed.skills.map((skill, index) => ({
          name: skill.name,
          category: skill.category ?? undefined,
          orderIndex: skill.orderIndex ?? index,
        })),
      );
    }

    if (parsed.experiences?.length) {
      await this.replaceExperiences(
        saved.id,
        parsed.experiences.map((experience, index) => ({
          role: experience.role,
          companyName: experience.companyName ?? undefined,
          timeRange: experience.timeRange ?? undefined,
          companyLocation: experience.companyLocation ?? undefined,
          stack: experience.stack ?? undefined,
          achievements: experience.achievements ?? [],
          orderIndex: experience.orderIndex ?? index,
        })),
      );
    }

    if (parsed.educations?.length) {
      await this.replaceEducations(
        saved.id,
        parsed.educations.map((education, index) => ({
          degree: education.degree ?? undefined,
          major: education.major ?? undefined,
          university: education.university ?? undefined,
          timeRange: education.timeRange ?? undefined,
          orderIndex: education.orderIndex ?? index,
        })),
      );
    }

    return this.getResume(saved.id, userId);
  }

  async updateResume(resumeId: string, userId: string, dto: UpdateResumeDto): Promise<Resume> {
    const resume = await this.getResume(resumeId, userId);

    if (dto.contact) {
      resume.fullName = dto.contact.fullName ?? resume.fullName ?? null;
      resume.email = dto.contact.email ?? resume.email ?? null;
      resume.linkedin = dto.contact.linkedin ?? resume.linkedin ?? null;
      resume.github = dto.contact.github ?? resume.github ?? null;
      resume.country = dto.contact.country ?? resume.country ?? null;
      resume.personalWebsite = dto.contact.personalWebsite ?? resume.personalWebsite ?? null;
    }

    if (typeof dto.aboutMe !== 'undefined') {
      resume.aboutMe = dto.aboutMe ?? null;
    }

    if (typeof dto.lastCompletedStep === 'number') {
      resume.lastCompletedStep = dto.lastCompletedStep;
    }

    await this.resumeRepository.save(resume);

    if (dto.skills) {
      await this.replaceSkills(resumeId, dto.skills);
    }

    if (dto.experiences) {
      await this.replaceExperiences(resumeId, dto.experiences);
    }

    if (dto.educations) {
      await this.replaceEducations(resumeId, dto.educations);
    }

    return this.getResume(resumeId, userId);
  }

  async deleteResume(resumeId: string, userId: string): Promise<void> {
    const resume = await this.getResume(resumeId, userId);
    await this.resumeRepository.softRemove(resume);
  }

  getSkillSuggestions(professionDomain?: string, professionRole?: string): string[] {
    if (!professionDomain) {
      return [];
    }

    const domainKey = this.normalizeKey(professionDomain);
    const roleKey = professionRole ? this.normalizeKey(professionRole) : undefined;

    const domainMap = SKILL_RECOMMENDATIONS[domainKey];
    if (!domainMap) {
      return [];
    }

    const skillsSet = new Set<string>();

    if (roleKey && domainMap[roleKey]?.length) {
      domainMap[roleKey].forEach((skill) => skillsSet.add(skill));
    } else {
      Object.values(domainMap).forEach((skillList) => {
        skillList.forEach((skill) => skillsSet.add(skill));
      });
    }

    return Array.from(skillsSet);
  }

  async generateFeedback(uploadedResumeId: string, userId: string) {
    const uploadedResume = await this.uploadedResumeRepository.findOne({ where: { id: uploadedResumeId, userId } });
    if (!uploadedResume) {
      throw new NotFoundException('Uploaded resume not found');
    }

    const feedbackResponse = await this.llmApiService.generateFeedback(uploadedResume.claudeFileMeta as any);
    const textPart = feedbackResponse.content.find((part) => part.type === 'text');
    if (!textPart || textPart.type !== 'text') {
      throw new Error('Failed to read feedback response');
    }

    const feedbackJson = this.extractJson(textPart.text);

    await this.uploadedResumeRepository.update(uploadedResumeId, { feedback: feedbackJson });

    return JSON.parse(feedbackJson);
  }

  private async uploadResumeFile(file: Express.Multer.File, userId: string): Promise<UploadedResume> {
    const fileId = uuidv7();
    const fileBuffer = file.buffer;

    const [s3Result, claudeFileMeta] = await Promise.all([
      this.s3Service.uploadPdfFile(fileBuffer, `resumes/${fileId}.pdf`),
      this.llmApiService.uploadCVFile(fileBuffer, fileId),
    ]);

    const record = this.uploadedResumeRepository.create({
      userId,
      s3Url: s3Result.url,
      claudeFileMeta: JSON.parse(JSON.stringify(claudeFileMeta)) as Record<string, unknown>,
    });

    return this.uploadedResumeRepository.save(record);
  }

  private async replaceSkills(resumeId: string, skills: ResumeSkillDto[]) {
    await this.resumeSkillRepository.delete({ resumeId });
    if (!skills.length) {
      return;
    }

    const entities = skills.map((skill, index) =>
      this.resumeSkillRepository.create({
        resumeId,
        name: skill.name,
        category: skill.category ?? null,
        orderIndex: skill.orderIndex ?? index,
      }),
    );

    await this.resumeSkillRepository.save(entities);
  }

  private async replaceExperiences(resumeId: string, experiences: ResumeExperienceDto[]) {
    await this.resumeExperienceRepository.delete({ resumeId });
    if (!experiences.length) {
      return;
    }

    const entities = experiences.map((experience, index) =>
      this.resumeExperienceRepository.create({
        resumeId,
        role: experience.role,
        companyName: experience.companyName ?? null,
        timeRange: experience.timeRange ?? null,
        companyLocation: experience.companyLocation ?? null,
        stack: experience.stack ?? null,
        achievements: experience.achievements ?? [],
        orderIndex: experience.orderIndex ?? index,
      }),
    );

    await this.resumeExperienceRepository.save(entities);
  }

  private async replaceEducations(resumeId: string, educations: ResumeEducationDto[]) {
    await this.resumeEducationRepository.delete({ resumeId });
    if (!educations.length) {
      return;
    }

    const entities = educations.map((education, index) =>
      this.resumeEducationRepository.create({
        resumeId,
        degree: education.degree ?? null,
        major: education.major ?? null,
        university: education.university ?? null,
        timeRange: education.timeRange ?? null,
        orderIndex: education.orderIndex ?? index,
      }),
    );

    await this.resumeEducationRepository.save(entities);
  }

  private normalizeKey(value: string) {
    return value
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private extractJson(text: string) {
    const trimmed = text.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      return trimmed;
    }

    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');

    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error('Unable to extract JSON body from feedback response');
    }

    return trimmed.slice(firstBrace, lastBrace + 1);
  }
}
