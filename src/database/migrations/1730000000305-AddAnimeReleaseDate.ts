import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAnimeReleaseDate1730000000305
  implements MigrationInterface
{
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE anime
      ADD COLUMN IF NOT EXISTS release_date date;
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE anime
      DROP COLUMN IF EXISTS release_date;
    `);
  }
}