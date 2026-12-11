import { describe, expect, it } from 'vitest';
import { cleanMongoUri } from '../src/config/env.js';

const URI = 'mongodb+srv://u:p@c.mongodb.net/taskflow?retryWrites=true';

describe('cleanMongoUri', () => {
  it.each([
    URI,
    `  ${URI}\n`,
    `"${URI}"`,
    `'${URI}'`,
    `MONGO_URI=${URI}`,
    ` MONGO_URI = "${URI}" `,
  ])('normalises %j', (raw) => {
    expect(cleanMongoUri(raw)).toBe(URI);
  });

  it('rejects other values without leaking them', () => {
    expect(() => cleanMongoUri('cluster0.mongodb.net/secretpassword')).toThrow(/starts with "cluster0.mon" \(length 35\)/);
  });
});
