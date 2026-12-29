import { qs } from './api';

export type SearchValue = string | string[] | undefined;

const MAX_PAGE = 10000;

export function firstValue(value: SearchValue) {
  return (Array.isArray(value) ? value[0] : value) ?? '';
}

export function pageNumber(value: SearchValue) {
  const number = Number(firstValue(value));

  return Number.isInteger(number) &&
    number >= 1 &&
    number <= MAX_PAGE
    ? number
    : 1;
}

export function pageHref(
  path: string,
  params: Record<string, string | undefined>,
  page = 1
) {
  const query = qs({
    ...params,
    page: page > 1 ? page : undefined
  });

  return query ? `${path}?${query}` : path;
}
