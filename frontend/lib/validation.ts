import {z} from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .email('Enter a valid email')
    .max(254),

  password: z
    .string()
    .min(1)
    .max(72)
});

export const registerSchema = z
  .object({
    username: z
      .string()
      .regex(
        /^[a-z0-9_]{3,32}$/,
        'Use 3–32 lowercase letters, numbers or underscores'
      ),

    email: z
      .string()
      .email('Enter a valid email')
      .max(254),

    password: z
      .string()
      .min(10, 'Use at least 10 characters')
      .max(72),

    confirmPassword: z.string()
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      path: ['confirmPassword'],
      message: 'Passwords do not match'
    }
  );

export const creatorRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, 'Use at least 10 characters')
    .max(500, 'Use at most 500 characters')
});

export const uploadSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Enter a title')
    .max(160, 'Use at most 160 characters'),

  synopsis: z
    .string()
    .trim()
    .min(1, 'Enter a synopsis')
    .max(5000, 'Use at most 5000 characters'),

  visibility: z.enum(['public', 'private']),

  genreId: z
    .string()
    .uuid()
    .nullable()
    .optional(),

  rightsConfirmed: z
    .boolean()
    .refine(
      (value) => value,
      'Confirm that you own or can share this media'
    )
});

export const animeSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),

  title: z
    .string()
    .min(1)
    .max(160),

  synopsis: z
    .string()
    .min(1)
    .max(5000),

  releaseYear: z
    .coerce
    .number()
    .int()
    .min(1900)
    .max(2100),

  status: z.enum([
    'announced',
    'airing',
    'completed'
  ]),

  posterUrl: z
    .string()
    .url()
    .nullable()
    .optional(),

  isFeatured: z.boolean(),
  isPublished: z.boolean(),

  genreIds: z.array(
    z.string().uuid()
  )
});