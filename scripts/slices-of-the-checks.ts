import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";

export interface Slice {
  slice: string;
  reads: string[];
}

export interface Ran {
  slice: string;
  status: number;
  said: string;
}

export const testFilesAJob = 8;
const commandOfATestFile = ["node", "--import=./scripts/slow.ts", "--test", "--test-concurrency=4", "--test-reporter=tap"];
const startOfThePasses = "refs/passes/";
const refsAPage = 100;
const lettersOfAKey = 16;

const isASlice = (one: unknown): one is Slice =>
  typeof one === "object" &&
  one !== null &&
  "slice" in one &&
  typeof one.slice === "string" &&
  "reads" in one &&
  Array.isArray(one.reads) &&
  one.reads.every((file) => typeof file === "string");

export const slices = () =>
  execFileSync("node", ["scripts/slices.ts"], { encoding: "utf8" })
    .split("\n")
    .filter((line) => line.startsWith("{"))
    .map((line): unknown => JSON.parse(line))
    .filter(isASlice);

const hashOf = (content: string | Buffer) => createHash("sha256").update(content).digest("hex");

export const keyOf = (one: Slice) =>
  hashOf(JSON.stringify([one.slice, commandOfATestFile, one.reads.map((file) => [file, hashOf(readFileSync(file))])])).slice(
    0,
    lettersOfAKey,
  );

const leftOfTheLimit = { requests: "not read" };

export const answerOfGitHub = async (path: string, body?: unknown) => {
  const answer = await fetch(`${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  leftOfTheLimit.requests = answer.headers.get("x-ratelimit-remaining") ?? leftOfTheLimit.requests;
  return answer;
};

export const requestsLeft = () => leftOfTheLimit.requests;

export const eachPageOf = async (path: string) => {
  const read: unknown[] = [];
  for (let page = 1; ; page += 1) {
    const answer = await answerOfGitHub(`${path}${path.includes("?") ? "&" : "?"}per_page=${refsAPage}&page=${page}`);
    if (!answer.ok) {
      throw new Error(`GitHub answered ${answer.status} to ${path}`);
    }
    const rows: unknown = await answer.json();
    if (!Array.isArray(rows)) {
      throw new Error(`GitHub answered no list to ${path}`);
    }
    read.push(...rows);
    if (rows.length < refsAPage) {
      return read;
    }
  }
};

const refOf = (one: unknown) =>
  typeof one === "object" && one !== null && "ref" in one && typeof one.ref === "string" ? one.ref : "";

export const passesKept = async () => {
  try {
    const refs = await eachPageOf("git/matching-refs/passes/");
    return new Set(refs.flatMap((one) => refOf(one).slice(startOfThePasses.length).split("-")));
  } catch (error) {
    console.log(`the passes that are kept were not read, so no pass is used again: ${String(error)}`);
    return new Set<string>();
  }
};

export const keepThePassesOf = async (passed: Slice[]) => {
  if (passed.length === 0) {
    return;
  }
  const answer = await answerOfGitHub("git/refs", {
    ref: `${startOfThePasses}${passed.map(keyOf).join("-")}`,
    sha: process.env.GITHUB_SHA,
  });
  if (!answer.ok && answer.status !== 422) {
    console.log(`the passes of ${passed.map((one) => one.slice).join(", ")} were not kept: GitHub answered ${answer.status}`);
  }
};

const ranAlone = (one: Slice) =>
  new Promise<Ran>((resolve) => {
    const said: Buffer[] = [];
    const [program = "node", ...words] = [...commandOfATestFile, one.slice];
    const child = spawn(program, words, { stdio: ["ignore", "pipe", "pipe"] });
    child.stdout.on("data", (chunk: Buffer) => said.push(chunk));
    child.stderr.on("data", (chunk: Buffer) => said.push(chunk));
    child.on("error", (error) => resolve({ slice: one.slice, status: 127, said: String(error) }));
    child.on("close", (code) =>
      resolve({ slice: one.slice, status: code ?? 128, said: Buffer.concat(said).toString("utf8") }),
    );
  });

export const ranAndKept = async (some: Slice[]) => {
  const waiting = [...some];
  const ended: Ran[] = [];
  const takenOneAfterAnother = async () => {
    for (let one = waiting.shift(); one !== undefined; one = waiting.shift()) {
      const ran = await ranAlone(one);
      console.log(`${ran.status === 0 ? "passed" : "failed"}: ${ran.slice}\n${ran.said}`);
      ended.push(ran);
    }
  };
  await Promise.all(Array.from({ length: availableParallelism() }, takenOneAfterAnother));
  await keepThePassesOf(some.filter((one) => ended.some((ran) => ran.slice === one.slice && ran.status === 0)));
  const failed = ended.filter((ran) => ran.status !== 0).map((ran) => ran.slice);
  console.log(
    `${ended.length - failed.length} of ${ended.length} test files passed${failed.length === 0 ? "" : `; failed: ${failed.join(", ")}`}; ${requestsLeft()} requests are left of the limit`,
  );
  return failed.length === 0;
};
