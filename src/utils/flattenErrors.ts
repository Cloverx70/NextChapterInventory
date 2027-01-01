export function flattenErrors(errors: any[]): string[] {
  const messages: string[] = [];

  for (const error of errors) {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints).toString());
    }

    if (error.children?.length) {
      messages.push(...this.flattenErrors(error.children));
    }
  }

  return messages;
}
