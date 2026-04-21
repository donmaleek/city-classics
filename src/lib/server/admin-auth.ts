import "server-only";

import crypto from "node:crypto";

const COOKIE_NAME = "city_classics_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

type AdminSession = {
  issuedAt: number;
  username: string;
};

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? "dev-admin-session-secret-change-me";
}

function sign(value: string) {
  return crypto.createHmac("sha256", getSessionSecret()).update(value).digest("hex");
}

export function createAdminSessionToken(username: string) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({ issuedAt, username: username.trim().toLowerCase() }),
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

export function readAdminSession(token?: string): AdminSession | null {
  if (!token) {
    return null;
  }

  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }

  if (sign(payload) !== signature) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      issuedAt?: number;
      username?: string;
    };

    if (!parsed.issuedAt || !parsed.username) {
      return null;
    }

    const age = Math.floor(Date.now() / 1000) - parsed.issuedAt;
    if (age > SESSION_TTL_SECONDS) {
      return null;
    }

    return {
      issuedAt: parsed.issuedAt,
      username: parsed.username,
    };
  } catch {
    return null;
  }
}

export function verifyAdminSessionToken(token?: string) {
  return readAdminSession(token) !== null;
}

export function getAdminCookieName() {
  return COOKIE_NAME;
}

export function getAdminPassword() {
  return process.env.ADMIN_DASHBOARD_PASSWORD;
}

export function getAdminUsername() {
  return (process.env.ADMIN_DASHBOARD_USERNAME ?? "admin").trim().toLowerCase();
}
