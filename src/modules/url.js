export function getBaseUrl(headersLike) {
  const envBaseUrl =
    process.env.NEXT_PUBLIC_URL ||
    process.env.NEXTAUTH_URL ||
    process.env.APP_URL;

  if (envBaseUrl) {
    return envBaseUrl.replace(/\/$/, "");
  }

  const getHeader = (key) => {
    if (!headersLike) {
      return undefined;
    }
    if (typeof headersLike.get === "function") {
      return headersLike.get(key) || undefined;
    }
    return headersLike[key];
  };

  const host = getHeader("x-forwarded-host") || getHeader("host");
  const protocol = getHeader("x-forwarded-proto") || "http";

  if (host) {
    return `${protocol}://${host}`;
  }

  return "http://localhost:3000";
}