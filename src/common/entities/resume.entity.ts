import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { v7 as uuidv7 } from 'uuid';

import { User } from './user.entity';
import { UploadedResume } from './uploaded-resume.entity';
import { ResumeExperience } from './resume-experience.entity';
import { ResumeEducation } from './resume-education.entity';
import { ResumeSkill } from './resume-skill.entity';

export enum ResumeSourceType {
  BUILDER = 'builder',
  IMPORTED = 'imported',
}

@Entity('resumes')
export class Resume {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @BeforeInsert()
  generateId() {
    this.id = uuidv7();
  }

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'uploaded_resume_id', type: 'uuid', nullable: true })
  uploadedResumeId: string | null;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'profession_domain', type: 'varchar', length: 120, nullable: true })
  professionDomain: string | null;

  @Column({ name: 'profession_role', type: 'varchar', length: 120, nullable: true })
  professionRole: string | null;

  @Column({ name: 'source_type', type: 'varchar', length: 20, default: ResumeSourceType.BUILDER })
  sourceType: ResumeSourceType;

  @Column({ name: 'last_completed_step', type: 'smallint', default: 0 })
  lastCompletedStep: number;

  @Column({ name: 'full_name', type: 'varchar', length: 255, nullable: true })
  fullName: string | null;

  @Column({ name: 'email', type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ name: 'linkedin', type: 'varchar', length: 255, nullable: true })
  linkedin: string | null;

  @Column({ name: 'github', type: 'varchar', length: 255, nullable: true })
  github: string | null;

  @Column({ name: 'country', type: 'varchar', length: 120, nullable: true })
  country: string | null;

  @Column({ name: 'personal_website', type: 'varchar', length: 255, nullable: true })
  personalWebsite: string | null;

  @Column({ name: 'about_me', type: 'text', nullable: true })
  aboutMe: string | null;

  @Column({ name: 'parsed_data', type: 'jsonb', nullable: true })
  parsedData: Record<string, unknown> | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => User, (user) => user.resumes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => UploadedResume, (uploadedResume) => uploadedResume.resumes, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'uploaded_resume_id' })
  uploadedResume: UploadedResume | null;

  @OneToMany(() => ResumeExperience, (experience) => experience.resume, {
    cascade: true,
  })
  experiences: ResumeExperience[];

  @OneToMany(() => ResumeEducation, (education) => education.resume, {
    cascade: true,
  })
  educations: ResumeEducation[];

  @OneToMany(() => ResumeSkill, (skill) => skill.resume, {
    cascade: true,
  })
  skills: ResumeSkill[];
}

