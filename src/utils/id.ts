let counter = 0;

/** ID unik lokal. Date.now() saja bisa bentrok untuk dua event dalam satu milidetik. */
export const createId = (prefix: string): string => {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
};
