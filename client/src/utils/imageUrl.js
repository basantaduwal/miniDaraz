const apiUrl = import.meta.env.VITE_API_URL || '/api';

const apiOrigin = /^https?:\/\//i.test(apiUrl)
  ? apiUrl.replace(/\/api\/?$/, '')
  : '';

export const resolveImageUrl = (src) => {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  if (apiOrigin && src.startsWith('/')) {
    return `${apiOrigin}${src}`;
  }
  return src;
};
