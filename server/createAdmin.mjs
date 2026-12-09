// Admin accounts for the admin page, managed from a terminal (never through
// the website). Run from the server folder:
//
//   npm run create-admin -- <username>              type a password (hidden)
//   npm run create-admin -- <username> --generate   random passphrase, shown once
//   npm run create-admin -- <username> --delete     remove the account
//   npm run create-admin -- --list                  list the accounts
//
// Using it again for an existing username resets that password (after you
// confirm), which also signs that account out everywhere.
// Needs MONGODB_URI in server/.env, like the server itself.
import crypto from "node:crypto";
import readline from "node:readline";
import mongoose from "mongoose";
import dotenv from "dotenv";
import AdminUser from "./models/AdminUser.mjs";
import { hashPassword, MIN_PASSWORD_LENGTH } from "./auth.mjs";
import WORDS from "./passphraseWords.mjs";

dotenv.config();

const args = process.argv.slice(2);
const flags = new Set(args.filter((arg) => arg.startsWith("--")));
const username = (args.find((arg) => !arg.startsWith("--")) ?? "").trim().toLowerCase();

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Six random words, e.g. "cedar-lantern-otter-quartz-meadow-violin".
function generatePassphrase() {
  return Array.from({ length: 6 }, () => WORDS[crypto.randomInt(WORDS.length)]).join("-");
}

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => rl.question(question, (answer) => { rl.close(); resolve(answer); }));
}

// Reads a line without showing what is typed.
function askHidden(question) {
  return new Promise((resolve) => {
    const input = process.stdin;
    process.stdout.write(question);
    if (!input.isTTY) {
      // Piped input (e.g. a script): read one line as is.
      const rl = readline.createInterface({ input });
      rl.once("line", (line) => { rl.close(); resolve(line); });
      return;
    }
    let value = "";
    input.setRawMode(true);
    input.resume();
    input.setEncoding("utf8");
    function onData(chunk) {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          input.setRawMode(false);
          input.pause();
          input.removeListener("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") { process.stdout.write("\n"); process.exit(130); } // Ctrl+C
        if (char === "\u007f" || char === "\b") value = value.slice(0, -1);
        else if (char >= " ") value += char;
      }
    }
    input.on("data", onData);
  });
}

async function main() {
  if (!process.env.MONGODB_URI) fail("MONGODB_URI is missing in server/.env.");
  await mongoose.connect(process.env.MONGODB_URI);

  if (flags.has("--list")) {
    const users = await AdminUser.find().sort({ username: 1 }).lean();
    if (!users.length) console.log("No admin accounts yet.");
    for (const user of users) {
      console.log(`${user.username}  (last sign-in: ${user.lastLoginAt ? user.lastLoginAt.toISOString() : "never"})`);
    }
    return;
  }

  if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
    fail("Give a username of 3 to 32 letters, digits, dots, dashes or underscores,\n"
      + "e.g.  npm run create-admin -- jimmy");
  }
  const existing = await AdminUser.findOne({ username });

  if (flags.has("--delete")) {
    if (!existing) fail(`There is no account "${username}".`);
    const answer = await ask(`Delete the account "${username}"? Type yes to confirm: `);
    if (answer.trim().toLowerCase() !== "yes") fail("Nothing was changed.");
    await AdminUser.deleteOne({ username });
    console.log(`Deleted "${username}".`);
    return;
  }

  if (existing) {
    const answer = await ask(`"${username}" already exists. Reset its password? (y/N) `);
    if (!/^y(es)?$/i.test(answer.trim())) fail("Nothing was changed.");
  }

  let password;
  if (flags.has("--generate")) {
    password = generatePassphrase();
  } else {
    password = await askHidden(`Password for ${username} (at least ${MIN_PASSWORD_LENGTH} characters): `);
    if (password.length < MIN_PASSWORD_LENGTH) fail(`Too short: use at least ${MIN_PASSWORD_LENGTH} characters. Nothing was changed.`);
    const again = await askHidden("Type it again: ");
    if (again !== password) fail("The two passwords differ. Nothing was changed.");
  }

  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.passwordHash = passwordHash;
    existing.passwordChangedAt = new Date();
    await existing.save();
  } else {
    await AdminUser.create({ username, passwordHash, passwordChangedAt: new Date() });
  }

  console.log(existing ? `Password reset for "${username}".` : `Created "${username}".`);
  if (flags.has("--generate")) {
    console.log("\nPassphrase (shown only now; keep it in a password manager):\n");
    console.log(`    ${password}\n`);
  }
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
