import {
  BeforeInsert,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { v7 as uuidv7 } from 'uuid';

import { Resume } from './resume.entity';

@Entity('resume_educations')
export class ResumeEducation {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @BeforeInsert()
  generateId() {
    this.id = uuidv7();
  }

  @Column({ name: 'resume_id', type: 'uuid' })
  resumeId: string;

  @Column({ name: 'degree', type: 'varchar', length: 255, nullable: true })
  degree: string | null;

  @Column({ name: 'major', type: 'varchar', length: 255, nullable: true })
  major: string | null;

  @Column({ name: 'university', type: 'varchar', length: 255, nullable: true })
  university: string | null;

  @Column({ name: 'time_range', type: 'varchar', length: 120, nullable: true })
  timeRange: string | null;

  @Column({ name: 'order_index', type: 'smallint', default: 0 })
  orderIndex: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => Resume, (resume) => resume.educations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resume_id' })
  resume: Resume;
}

