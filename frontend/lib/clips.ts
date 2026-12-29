import { cache } from 'react';

import { serverApi } from './server-api';
import type { Upload } from './types';

// Shared by the clip page and its metadata, so it is fetched once.
export const getClip = cache((id: string) =>
  serverApi<Upload>(`/uploads/${encodeURIComponent(id)}`).catch(
    () => null
  )
);
