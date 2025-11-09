import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ResumeContactDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  linkedin?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  github?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  country?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  personalWebsite?: string;
}

export class ResumeSkillDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  category?: string;

  @IsOptional()
  @IsInt()
  orderIndex?: number;
}

export class ResumeExperienceDto {
  @IsString()
  @MaxLength(255)
  role: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  companyName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  timeRange?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  companyLocation?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  stack?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayMinSize(0)
  @IsString({ each: true })
  achievements?: string[];

  @IsOptional()
  @IsInt()
  orderIndex?: number;
}

export class ResumeEducationDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  degree?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  major?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  university?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  timeRange?: string;

  @IsOptional()
  @IsInt()
  orderIndex?: number;
}

export class UpdateResumeDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => ResumeContactDto)
  contact?: ResumeContactDto;

  @IsOptional()
  @IsString()
  aboutMe?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeSkillDto)
  skills?: ResumeSkillDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeExperienceDto)
  experiences?: ResumeExperienceDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResumeEducationDto)
  educations?: ResumeEducationDto[];

  @IsOptional()
  @IsInt()
  lastCompletedStep?: number;
}

