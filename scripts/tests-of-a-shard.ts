import { ranAndKept, slices } from "./slices-of-the-checks.ts";

const named = (process.env.SHARD ?? "").split(" ").filter((file) => file !== "");
const mine = slices().filter((one) => named.includes(one.slice));

if (mine.length !== named.length) {
  console.error(`the shard names ${named.length} test files, and ${mine.length} of them are test files of this commit`);
  process.exitCode = 1;
} else if (!(await ranAndKept(mine))) {
  process.exitCode = 1;
}
