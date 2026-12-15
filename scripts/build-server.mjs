import {execFileSync} from "node:child_process";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
execFileSync(process.execPath,[require.resolve("next/dist/bin/next"),"build","--webpack"],{
  stdio:"inherit",env:{...process.env,RW_SERVER:"1"}
});
