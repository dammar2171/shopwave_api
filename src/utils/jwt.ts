import jwt from "jsonwebtoken"
import { env } from "@/config/env"

export interface JwtPayload {
  userId: string
  role: "USER" | "ADMIN"
}

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtAccessSecret as jwt.Secret, {
    expiresIn: env.jwtAccessExpires as jwt.SignOptions["expiresIn"],
  })
}

export function signRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtRefereshSecret as jwt.Secret, {
    expiresIn: env.jwtRefreshExpires as jwt.SignOptions["expiresIn"],
  })
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtAccessSecret as jwt.Secret) as JwtPayload
}

export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, env.jwtRefereshSecret) as JwtPayload
}