export const MAX = 5_000_000;
export function assertSize(bytes) {
  if (bytes > MAX) throw new Error(`Upload size exeeded: ${bytes} bytes, the limit is ${MAX}`);
}
