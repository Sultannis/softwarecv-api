import { Module } from '@nestjs/common';
import { ResumesService } from './resumes.service';
import { ResumesController } from './resumes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UploadedResume } from '../../common/entities/uploaded-resume.entity';
import { Resume } from '../../common/entities/resume.entity';
import { ResumeExperience } from '../../common/entities/resume-experience.entity';
import { ResumeEducation } from '../../common/entities/resume-education.entity';
import { ResumeSkill } from '../../common/entities/resume-skill.entity';
import { S3Module } from '../s3/s3.module';
import { LlmApiModule } from '../llm-api/llm-api.module';
import { ResumeExtractionService } from './resume-extraction.service';

@Module({
  imports: [TypeOrmModule.forFeature([UploadedResume, Resume, ResumeExperience, ResumeEducation, ResumeSkill]), S3Module, LlmApiModule],
  providers: [ResumesService, ResumeExtractionService],
  controllers: [ResumesController],
})
export class ResumesModule {}
