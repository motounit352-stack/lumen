import argon2 from 'argon2';

// Pre-computed dummy Argon2id hash used when an email is not found to mitigate timing enumeration
const DUMMY_HASH =
  '$argon2id$v=19$m=65536,t=3,p=1$c29tZXNhbHR2YWx1ZTEyMw$8oK3w2v1e3Q9q3f8h1J8x7W6e2R4t6Y8u0I2o4P6a8s';

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
    raw: false,
  });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

export async function verifyDummyPassword(password: string): Promise<void> {
  try {
    await argon2.verify(DUMMY_HASH, password);
  } catch {
    // Intentionally ignore dummy mismatch
  }
}
