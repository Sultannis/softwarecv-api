import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import * as multer from 'multer';

import { ResumesService } from './resumes.service';
import { UserGuard } from '../auth/guards/user.guard';
import { CreateResumeDto } from './dto/create-resume.dto';
import { UpdateResumeDto } from './dto/update-resume.dto';
import { SkillSuggestionsQueryDto } from './dto/skill-suggestions.dto';

const resumeUploadInterceptor = FileInterceptor('resume', {
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new BadRequestException('Invalid file type. Only PDF files are allowed.'), false);
    }
  },
});

@Controller('resumes')
@UseGuards(UserGuard)
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @Get()
  async list(@Req() req: Request) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    return this.resumesService.listResumes(req.user.id);
  }

  @Get('skill-suggestions')
  async skillSuggestions(@Query() query: SkillSuggestionsQueryDto) {
    return {
      skills: this.resumesService.getSkillSuggestions(query.professionDomain, query.professionRole),
    };
  }

  @Get(':resumeId')
  async getResume(@Req() req: Request, @Param('resumeId') resumeId: string) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    return this.resumesService.getResume(resumeId, req.user.id);
  }

  @Post()
  async createResume(@Req() req: Request, @Body() body: CreateResumeDto) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    return this.resumesService.createResume(req.user.id, body);
  }

  @Post('import')
  @UseInterceptors(resumeUploadInterceptor)
  async importResume(
    @Req() req: Request,
    @Body() body: CreateResumeDto,
    @UploadedFile() resumeFile: Express.Multer.File,
  ) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    return this.resumesService.importResume(req.user.id, body, resumeFile);
  }

  @Patch(':resumeId')
  async updateResume(
    @Req() req: Request,
    @Param('resumeId') resumeId: string,
    @Body() body: UpdateResumeDto,
  ) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    return this.resumesService.updateResume(resumeId, req.user.id, body);
  }

  @Delete(':resumeId')
  async deleteResume(@Req() req: Request, @Param('resumeId') resumeId: string) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    await this.resumesService.deleteResume(resumeId, req.user.id);

    return {
      success: true,
    };
  }

  @Post('/uploaded/:uploadedResumeId/generate-feedback')
  async generateFeedback(
    @Req() req: Request,
    @Param('uploadedResumeId') uploadedResumeId: string,
  ) {
    if (!req.user?.id) {
      throw new UnauthorizedException('User not found');
    }

    const feedback = await this.resumesService.generateFeedback(uploadedResumeId, req.user.id);

    return {
      feedback,
    };
  }
}
