import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
} from '@nestjs/swagger';

import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

import { AnimeStatus } from '../../../common/domain';
import { NormalizeKey, Trim } from '../../../common/inputs';

export class CreateAnimeDto {
  @ApiProperty({ example: 'your-lie-in-april' })
  @NormalizeKey()
  @IsString()
  @Length(2, 140)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @ApiProperty({ example: 'Your Lie in April' })
  @Trim()
  @IsString()
  @Length(1, 160)
  title!: string;

  @ApiProperty({
    example: 'A story about music, friendship, and love.',
  })
  @Trim()
  @IsString()
  @Length(1, 5000)
  synopsis!: string;

  @ApiProperty({
    example: 2014,
    minimum: 1900,
    maximum: 2100,
  })
  @IsInt()
  @Min(1900)
  @Max(2100)
  releaseYear!: number;

  @ApiPropertyOptional({
    type: String,
    format: 'date',
    nullable: true,
    example: '2014-10-10',
  })
  @IsOptional()
  @IsDateString()
  releaseDate?: string | null;

  @ApiProperty({
    enum: AnimeStatus,
    example: AnimeStatus.COMPLETED,
  })
  @IsEnum(AnimeStatus)
  status!: AnimeStatus;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'PG',
  })
  @Trim()
  @IsOptional()
  @IsString()
  @Length(1, 20)
  ageRating?: string | null;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: '/posters/your-lie-in-april.jpg',
  })
  @Trim()
  @IsOptional()
  @IsString()
  @Matches(/^\/(?!\/)[^\s]+$/, {
    message: 'posterUrl must start with / and be a local path',
  })
  @MaxLength(2048)
  posterUrl?: string | null;

  @ApiPropertyOptional({ default: false })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: false })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({
    type: [String],
    description: 'Genre UUIDs.',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayUnique((id: unknown) =>
    typeof id === 'string' ? id.toLowerCase() : id,
  )
  @ArrayMaxSize(20)
  @IsUUID('4', { each: true })
  genreIds?: string[];
}

export class UpdateAnimeDto extends PartialType(CreateAnimeDto, {
  skipNullProperties: false,
}) {}