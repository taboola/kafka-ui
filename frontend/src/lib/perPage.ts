import { PER_PAGE } from 'lib/constants';

export const PER_PAGE_OPTIONS = [PER_PAGE, 50, 100, 200];
const STORAGE_KEY = 'perPage';

// The URL wins, then the last choice of the user, then the default.
export const getPerPage = (searchParams: URLSearchParams) => {
  const fromUrl = Number(searchParams.get('perPage'));
  if (fromUrl > 0) return fromUrl;
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  return PER_PAGE_OPTIONS.includes(saved) ? saved : PER_PAGE;
};

export const savePerPage = (perPage: number) =>
  localStorage.setItem(STORAGE_KEY, String(perPage));
