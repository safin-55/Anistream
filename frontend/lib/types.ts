export type User = {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  isVerifiedUploader: boolean;
  createdAt: string;
};

export type Page<T> = {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type Genre = {
  id: string;
  name: string;
  isPublished: boolean;
};

export type Anime = {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  releaseYear: number;
  releaseDate?: string | null;
  status: 'announced' | 'airing' | 'completed';
  ageRating?: string | null;
  posterUrl?: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  genres?: Genre[];
};

export type Season = {
  id: string;
  animeId: string;
  seasonNumber: number;
  title: string;
  isPublished: boolean;
};

export type Episode = {
  id: string;
  seasonId: string;
  episodeNumber: number;
  title: string;
  synopsis: string;
  durationSeconds: number;
  isPublished: boolean;
};

export type CatalogueItem = {
  id: string;
  title: string;
  synopsis: string;
  kind: 'anime' | 'upload';
  posterUrl?: string | null;
  createdAt: string;
  detailPath: string;
};

export type Playback = {
  episodeId: string;
  type: 'direct' | 'embed' | 'upload';
  url: string;
  previousEpisodeId: string | null;
  nextEpisodeId: string | null;
};

export type Upload = {
  id: string;
  title: string;
  synopsis: string;
  visibility: 'public' | 'private';
  genreId: string | null;
  sizeBytes: number;
  streamPath: string;
  sharePath: string | null;
  ownerId?: string;
  createdAt: string;
  updatedAt: string;
};

export type WatchlistItem = {
  animeId: string;
  addedAt: string;
  title: string;
  posterUrl: string | null;
};

export type ProgressItem = {
  episodeId: string;
  episodeTitle: string;
  seasonId: string;
  lastPositionSeconds: number;
  durationSeconds: number;
  isCompleted: boolean;
  updatedAt: string;
};

export type UploaderRequest = {
  id: string;
  userId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewNote?: string | null;
  createdAt: string;
  reviewedAt?: string | null;
};

export type AuditLog = {
  id: string;
  actorId?: string | null;
  action: string;
  targetType: string;
  targetId: string;
  detail?: Record<string, unknown>;
  createdAt: string;
};