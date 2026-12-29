import { ApiError } from './api';

// fetch cannot report upload progress, so this uses XMLHttpRequest.
export function uploadClip(
  body: FormData,
  signal: AbortSignal,
  onProgress: (percent: number) => void
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open('POST', '/api/backend/uploads');
    request.responseType = 'json';

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(
          Math.round((event.loaded / event.total) * 100)
        );
      }
    };

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        resolve();
        return;
      }

      reject(
        new ApiError(
          request.status,
          request.response?.message ||
            'The clip could not be uploaded',
          request.response
        )
      );
    };

    request.onerror = () =>
      reject(
        new Error('Connection lost. Check it and try again.')
      );

    request.onabort = () =>
      reject(new DOMException('Upload cancelled', 'AbortError'));

    signal.addEventListener('abort', () => request.abort(), {
      once: true
    });

    request.send(body);
  });
}
