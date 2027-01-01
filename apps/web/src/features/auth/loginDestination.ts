export function loginDestination(from: unknown): string {
  if (typeof from !== "string" || /[\\\s%]/.test(from.split(/[?#]/)[0])) return "/travels";
  const pathname = from.split(/[?#]/)[0];
  return /^\/(?:travels(?:\/(?:new|\d+(?:\/edit)?))?|public\/travels(?:\/\d+)?)$/.test(pathname)
    ? from
    : "/travels";
}
