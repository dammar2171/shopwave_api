import dotenv from 'dotenv';
dotenv.config();

function requireEnv(key:string):string{
  const value = process.env[key];
  if(!value){
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value;
}

export const env = {
  port: process.env.PORT,
  nodeEnv: process.env.NODE_ENV,
  databaseUrl: requireEnv("DATABASE_URL"),
  jwtAccessSecret: requireEnv("JWT_ACCESS_SECRET"),
  jwtRefereshSecret: requireEnv("JWT_REFRESH_SECRET"),
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
}