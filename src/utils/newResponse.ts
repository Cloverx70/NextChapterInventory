export default function newResponse<T = undefined>(
  code: number,
  message: string,
  data?: T,
) {
  return {
    code,
    message,
    ...(data === undefined ? {} : { data }),
  };
}
