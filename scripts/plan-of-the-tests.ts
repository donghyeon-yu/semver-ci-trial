import { appendFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { eachPageOf, keyOf, passesKept, ranAndKept, requestsLeft, slices, testFilesAJob } from "./slices-of-the-checks.ts";

const namesOf = (file: unknown) => {
  if (typeof file !== "object" || file === null) {
    return [];
  }
  const names = [
    "filename" in file ? file.filename : undefined,
    "previous_filename" in file ? file.previous_filename : undefined,
  ];
  return names.filter((name) => typeof name === "string");
};

const changed = new Set((await eachPageOf(`pulls/${process.env.PULL_REQUEST}/files`)).flatMap(namesOf));
const all = slices();
const readingWhatChanged = all.filter((one) => one.reads.some((file) => changed.has(file)));
const kept = await passesKept();
const toRun = readingWhatChanged.filter((one) => !kept.has(keyOf(one)));

console.log(
  `${all.length} test files; ${readingWhatChanged.length} read one of the ${changed.size} files that the pull request changes; ${toRun.length} of them have no pass kept for what they read; ${requestsLeft()} requests are left of the limit`,
);

const here = toRun.length <= availableParallelism();
const shards = here
  ? []
  : Array.from({ length: Math.ceil(toRun.length / testFilesAJob) }, (_, shard) =>
      toRun
        .slice(shard * testFilesAJob, (shard + 1) * testFilesAJob)
        .map((one) => one.slice)
        .join(" "),
    );
appendFileSync(process.env.GITHUB_OUTPUT ?? "/dev/null", `shards=${JSON.stringify(shards)}\n`);

if (here && !(await ranAndKept(toRun))) {
  process.exitCode = 1;
}
