export default function newResponse(
  code: number,
  message: string,
  data?: object,
) {
  return { code, message, data };
}
