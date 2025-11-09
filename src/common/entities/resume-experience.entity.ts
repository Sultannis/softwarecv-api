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

@Entity('resume_experiences')
export class ResumeExperience {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @BeforeInsert()
  generateId() {
    this.id = uuidv7();
  }

  @Column({ name: 'resume_id', type: 'uuid' })
  resumeId: string;

  @Column({ name: 'role', type: 'varchar', length: 255 })
  role: string;

  @Column({ name: 'company_name', type: 'varchar', length: 255, nullable: true })
  companyName: string | null;

  @Column({ name: 'time_range', type: 'varchar', length: 120, nullable: true })
  timeRange: string | null;

  @Column({ name: 'company_location', type: 'varchar', length: 255, nullable: true })
  companyLocation: string | null;

  @Column({ name: 'stack', type: 'varchar', length: 255, nullable: true })
  stack: string | null;

  @Column({ name: 'achievements', type: 'jsonb', nullable: true })
  achievements: string[] | null;

  @Column({ name: 'order_index', type: 'smallint', default: 0 })
  orderIndex: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deletedAt: Date | null;

  @ManyToOne(() => Resume, (resume) => resume.experiences, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'resume_id' })
  resume: Resume;
}

