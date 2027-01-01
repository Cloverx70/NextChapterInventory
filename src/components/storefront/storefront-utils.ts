export function formatStoreMoney(currency: string, value: number) {
  return `${currency}${Number(value).toFixed(2)}`;
}

export function storefrontErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}
