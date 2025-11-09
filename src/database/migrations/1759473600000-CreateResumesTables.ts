import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateResumesTables1759473600000 implements MigrationInterface {
  name = 'CreateResumesTables1759473600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'resumes',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'uploaded_resume_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'profession_domain',
            type: 'varchar',
            length: '120',
            isNullable: true,
          },
          {
            name: 'profession_role',
            type: 'varchar',
            length: '120',
            isNullable: true,
          },
          {
            name: 'source_type',
            type: 'varchar',
            length: '20',
            default: "'builder'",
          },
          {
            name: 'last_completed_step',
            type: 'smallint',
            default: 0,
          },
          {
            name: 'full_name',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'linkedin',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'github',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'country',
            type: 'varchar',
            length: '120',
            isNullable: true,
          },
          {
            name: 'personal_website',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'about_me',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'parsed_data',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
    );

    await queryRunner.createForeignKey(
      'resumes',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedTableName: 'users',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'resumes',
      new TableForeignKey({
        columnNames: ['uploaded_resume_id'],
        referencedTableName: 'uploaded_resumes',
        referencedColumnNames: ['id'],
        onDelete: 'SET NULL',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'resume_experiences',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'resume_id',
            type: 'uuid',
          },
          {
            name: 'role',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'company_name',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'time_range',
            type: 'varchar',
            length: '120',
            isNullable: true,
          },
          {
            name: 'company_location',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'stack',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'achievements',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'order_index',
            type: 'smallint',
            default: 0,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
    );

    await queryRunner.createForeignKey(
      'resume_experiences',
      new TableForeignKey({
        columnNames: ['resume_id'],
        referencedTableName: 'resumes',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'resume_educations',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'resume_id',
            type: 'uuid',
          },
          {
            name: 'degree',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'major',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'university',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'time_range',
            type: 'varchar',
            length: '120',
            isNullable: true,
          },
          {
            name: 'order_index',
            type: 'smallint',
            default: 0,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
    );

    await queryRunner.createForeignKey(
      'resume_educations',
      new TableForeignKey({
        columnNames: ['resume_id'],
        referencedTableName: 'resumes',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'resume_skills',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'resume_id',
            type: 'uuid',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
          },
          {
            name: 'category',
            type: 'varchar',
            length: '120',
            isNullable: true,
          },
          {
            name: 'order_index',
            type: 'smallint',
            default: 0,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
    );

    await queryRunner.createForeignKey(
      'resume_skills',
      new TableForeignKey({
        columnNames: ['resume_id'],
        referencedTableName: 'resumes',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('resume_skills');
    await queryRunner.dropTable('resume_educations');
    await queryRunner.dropTable('resume_experiences');
    await queryRunner.dropTable('resumes');
  }
}

