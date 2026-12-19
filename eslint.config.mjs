import next from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "out/**", "node_modules/**", ".venv/**", "next-env.d.ts", "public/sw.js", "public/vendor/**"] },
  ...next,
  ...nextTs,
];

export default config;
