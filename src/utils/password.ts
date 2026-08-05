import bcrypt from 'bcrypt';

const SALT_ROUND = 10;

export async function hashPassword (plainPassword:string):Promise<string>{
  return await bcrypt.hash(plainPassword,SALT_ROUND);
}

export async function comparePassword(plainPassword:string,hashPassword:string):Promise<boolean>{
  return await bcrypt.compare(plainPassword,hashPassword);
}

