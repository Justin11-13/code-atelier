export function inspectServer(
  address?: string,
): Promise<"ready" | "foreign" | "missing" | "unreachable">;
