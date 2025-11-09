import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SkillSuggestionsQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  professionDomain?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  professionRole?: string;
}

