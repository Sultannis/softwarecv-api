import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateResumeDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  professionDomain?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  professionRole?: string;
}

