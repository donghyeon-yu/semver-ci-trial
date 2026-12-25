import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";

interface Command {
  name: string;
  command: string[];
  variables: Record<string, string>;
  folder: string;
}

const isACommand = (one: unknown): one is Command =>
  typeof one === "object" &&
  one !== null &&
  "name" in one &&
  typeof one.name === "string" &&
  "folder" in one &&
  typeof one.folder === "string" &&
  "command" in one &&
  Array.isArray(one.command) &&
  one.command.every((word) => typeof word === "string") &&
  "variables" in one &&
  typeof one.variables === "object" &&
  one.variables !== null;

const read: unknown = JSON.parse(readFileSync(".run/commands.json", "utf8"));
if (!Array.isArray(read) || !read.every(isACommand)) {
  console.error("the commands of the job are not a list of commands");
  process.exit(1);
}

const lineOfAResult = "result-of-a-run ";

const endOf = (one: Command) =>
  new Promise<{ name: string; status: number; said: string }>((resolve) => {
    const said: Buffer[] = [];
    const [program, ...words] = one.command;
    if (program === undefined) {
      resolve({ name: one.name, status: 127, said: "no program is named" });
      return;
    }
    const child = spawn(program, words, {
      cwd: one.folder,
      env: { ...process.env, ...one.variables },
      stdio: ["ignore", "pipe", "pipe"],
    });
    child.stdout.on("data", (chunk: Buffer) => said.push(chunk));
    child.stderr.on("data", (chunk: Buffer) => said.push(chunk));
    child.on("error", (error) => resolve({ name: one.name, status: 127, said: String(error) }));
    child.on("close", (code) =>
      resolve({ name: one.name, status: code ?? 128, said: Buffer.concat(said).toString("utf8") }),
    );
  });

const waiting = [...read];
const results: Awaited<ReturnType<typeof endOf>>[] = [];
const takenOneAfterAnother = async () => {
  for (let one = waiting.shift(); one !== undefined; one = waiting.shift()) {
    const ended = await endOf(one);
    results.push(ended);
    console.log(`${lineOfAResult}${Buffer.from(JSON.stringify(ended)).toString("base64")}`);
  }
};
await Promise.all(Array.from({ length: availableParallelism() }, takenOneAfterAnother));

const startOfTheBranchOfAJob = "runs/";
const sentToGitHub = async (path: string, body: object) => {
  const answer = await fetch(`${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}/git/${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
    },
    body: JSON.stringify(body),
  });
  if (!answer.ok) {
    throw new Error(`GitHub answered ${answer.status} to ${path}`);
  }
  const said: unknown = await answer.json();
  return said;
};

const keptAsARef = async () => {
  const blob = await sentToGitHub("blobs", {
    content: Buffer.from(JSON.stringify(results)).toString("base64"),
    encoding: "base64",
  });
  if (typeof blob !== "object" || blob === null || !("sha" in blob) || typeof blob.sha !== "string") {
    throw new Error("GitHub answered no blob");
  }
  const job = (process.env.GITHUB_REF_NAME ?? "").slice(startOfTheBranchOfAJob.length);
  await sentToGitHub("refs", { ref: `refs/results/${job}`, sha: blob.sha });
};

try {
  await keptAsARef();
} catch (error) {
  console.log(`the results are in this log alone: ${String(error)}`);
}
