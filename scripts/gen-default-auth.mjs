// 构建时生成默认 auth.json（admin / 123456 的 scrypt 哈希）
// 仓库不存明文密码，镜像构建时动态生成，保证开箱即用
import { scryptSync, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

const KEY_LENGTH = 64;
const password = "123456";
const salt = randomBytes(16).toString("base64");
const hash = scryptSync(password, salt, KEY_LENGTH).toString("base64");
const auth = { tourist: true, username: "admin", password: `${salt}:${hash}` };

mkdirSync("server/data", { recursive: true });
writeFileSync("server/data/auth.json", JSON.stringify(auth, null, 2));
console.log("default auth.json generated");