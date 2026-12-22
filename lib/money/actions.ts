"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, deleteAccount } from "@/lib/auth/firebase";
import { endSession, getSession } from "@/lib/auth/session";
import * as store from "@/lib/db/firestore";
import type { Data, Db, Write } from "@/lib/db/firestore";
import { incomeKinds } from "@/lib/income";
import { categoryLabel, expenseCategories, incomeCategories } from "./categories";
import { currencyIds, toNaira } from "./currency";
import { getAccounts, getProfile, getTransaction } from "./data";
import { addDays, nextDue, today } from "./dates";
import { effectsOfChange, taxEffect, type Effects } from "./effects";
import { InvalidForm, MAX_KOBO, readForm, type FormState } from "./form";
import { sampleMoney } from "./sample";
import { newId, submit } from "./submit";
import type { Bill, Goal, Transaction } from "./types";
import { amountIn, money } from "@/lib/format";

const COLLECTIONS = ["accounts", "transactions", "months", "bills", "goals", "budgets"];
const expenseIds = Object.keys(expenseCategories);
const incomeIds = Object.keys(incomeCategories);

const refresh = () => revalidatePath("/dashboard", "layout");

/** IDs become part of a database path, so nothing but letters and numbers gets through. */
function readId(form: FormData, name = "id") {
  const id = form.get(name);
  if (typeof id !== "string" || !/^[a-z0-9]{1,40}$/.test(id)) {
    throw new InvalidForm({ [name]: "Choose one from the list." });
  }
  return id;
}

const effectWrites = (db: Db, effects: Effects): Write[] =>
  Object.entries(effects).map(([path, amounts]) => store.increment(db, path, amounts, path.startsWith("accounts/")));

const dateInPast = { min: "2000-01-01", outside: "Choose today or an earlier date." };

/** Kobo for one dollar, pound or euro. The ceiling catches an amount typed in the wrong box. */
function readRate(read: ReturnType<typeof readForm>) {
  const rate = read.money("rate");
  if (rate > 100_000_00) read.fail("rate", "That rate looks too high.");
  return rate;
}

/* Accounts */

export async function saveAccount(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const id = form.has("id") ? readId(form) : null;
    const old = id ? (await getAccounts(db)).find((account) => account.id === id) : null;
    if (id && !old) return { message: "This account has already been deleted." };

    const read = readForm(form);
    // An account keeps its currency: changing it would change what its transactions mean.
    const currency = old?.currency ?? read.oneOf("currency", currencyIds);
    const name = read.text("name", "Give the account a name.");
    const balance = read.money("balance", { min: -Infinity });
    const rate = currency === "NGN" ? null : readRate(read);
    if (Math.abs(toNaira(balance, rate)) > MAX_KOBO) read.fail("balance", "That's too large.");
    read.check();

    await store.commit(db, [
      id
        ? store.update(db, `accounts/${id}`, { name, balance, rate })
        : store.create(db, `accounts/${newId()}`, { name, balance, rate, currency }),
    ]);
    refresh();
    return { saved: id ? "Saved." : `${name} added.` };
  });
}

export async function removeAccount(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const id = readId(form);
    const uses = await Promise.all(
      ["account", "toAccount"].map((field) =>
        store.query(db, "transactions", { where: [[field, "EQUAL", id]], limit: 1 }),
      ),
    );
    if (uses.flat().length) return { message: "This account has transactions. Delete or move those first." };
    await store.commit(db, [store.remove(db, `accounts/${id}`)]);
    refresh();
  });
}

/* Transactions */

export async function saveTransaction(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const id = readId(form);
    const kind = read.oneOf("kind", ["expense", "income", "transfer"]);
    const amount = read.money("amount");
    const date = read.date("date", { ...dateInPast, max: today() });
    const note = read.text("note");
    const category =
      kind === "transfer"
        ? null
        : kind === "income"
          ? read.oneOf("incomeCategory", incomeIds)
          : read.oneOf("expenseCategory", expenseIds);

    const accounts = await getAccounts(db);
    const accountIds = accounts.map((account) => account.id);
    const account = read.oneOf("account", accountIds, "Choose an account.");
    const toAccount = kind === "transfer" ? read.oneOf("toAccount", accountIds, "Choose an account.") : null;
    if (kind === "transfer" && account === toAccount) read.fail("toAccount", "Choose a different account.");
    read.check();

    const old = form.has("isEdit") ? await getTransaction(db, id) : null;
    if (form.has("isEdit") && !old) return { message: "This transaction has already been deleted." };

    const from = accounts.find((item) => item.id === account)!;
    const to = accounts.find((item) => item.id === toAccount);
    const { currency } = from;
    const isForeign = currency !== "NGN";

    let rate: number | null = null;
    if (isForeign && kind !== "transfer") {
      rate = read.raw("rate") ? readRate(read) : from.rate;
      // The rate on screen belonged to the old currency.
      if (old?.rate && old.currency !== currency && rate === old.rate) {
        read.fail("rate", `Enter the rate for ${currency}.`);
      }
    }
    // Two accounts in one currency can't receive a different amount than was sent.
    const toAmount = to ? (to.currency === currency ? amount : read.money("toAmount")) : null;
    const naira = toNaira(amount, kind === "transfer" ? from.rate : rate);
    if (naira > MAX_KOBO) read.fail("amount", "That's too large.");
    read.check();

    // Correcting a note or a date shouldn't reprice the tax at today's percentage.
    const isSameMoney = old?.kind === kind && old.category === category && old.naira === naira;
    const tax = isSameMoney ? old.tax : taxEffect(kind, category, naira, (await getProfile(db)).taxRate);
    const data = { kind, amount, currency, rate, naira, date, account, toAccount, toAmount, category, note, tax };
    const writes = effectWrites(db, effectsOfChange({ add: [data], remove: old ? [old] : [] }));

    if (old) {
      await store.commit(db, [store.update(db, `transactions/${id}`, data, old.updateTime), ...writes]);
    } else {
      await createTransaction(db, id, data, writes);
    }
    refresh();
    const label = `${amountIn(currency, amount)} · ${note || categoryLabel(kind, category)}`;
    if (form.get("then") === "another") redirect(`/dashboard/add?kind=${kind}&saved=${encodeURIComponent(label)}`);
    redirect(old ? `/dashboard/accounts?month=${date.slice(0, 7)}` : "/dashboard");
  });
}

/**
 * A form carries the ID its transaction will get, so a double tap saves once.
 * Going back and filling in the same form again is different: that's a new one.
 */
async function createTransaction(db: Db, id: string, data: Data, effects: Write[]) {
  try {
    await store.commit(db, [store.create(db, `transactions/${id}`, data), ...effects]);
  } catch (error) {
    if (!(error instanceof store.DbError) || !["ALREADY_EXISTS", "FAILED_PRECONDITION"].includes(error.code))
      throw error;
    const saved = await store.getOne<Data>(db, `transactions/${id}`);
    if (!saved) throw error;
    if (Object.entries(data).every(([key, value]) => saved[key] === value)) return;
    await store.commit(db, [store.create(db, `transactions/${newId()}`, data), ...effects]);
  }
}

export async function removeTransaction(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const id = readId(form);
    const old = await getTransaction(db, id);
    if (old) {
      await store.commit(db, [
        store.remove(db, `transactions/${id}`, old.updateTime),
        ...effectWrites(db, effectsOfChange({ remove: [old] })),
      ]);
    }
    refresh();
    redirect(old ? `/dashboard/accounts?month=${old.date.slice(0, 7)}` : "/dashboard/accounts");
  });
}

/* Bills */

export async function saveBill(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const name = read.text("name", "Give the bill a name.");
    const amount = read.money("amount");
    const due = read.date("due");
    const repeat = read.oneOf("repeat", ["monthly", "weekly", "yearly", "once"]);
    const category = read.oneOf("category", expenseIds);
    read.check();

    if (form.has("id")) {
      const id = readId(form);
      const old = await store.getOne<Bill>(db, `bills/${id}`);
      if (!old) return { message: "This bill has already been deleted." };
      const anchorDay = old.due === due ? old.anchorDay : Number(due.slice(8));
      const data = { name, amount, due, repeat, category, anchorDay };
      await store.commit(db, [store.update(db, `bills/${id}`, data, old.updateTime)]);
    } else {
      const data = { name, amount, due, repeat, category, anchorDay: Number(due.slice(8)) };
      await store.commit(db, [store.create(db, `bills/${newId()}`, data)]);
    }
    refresh();
    return { saved: form.has("id") ? "Saved." : `${name} added.` };
  });
}

/** Records the payment and moves the bill to its next date, together. */
export async function payBill(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const id = readId(form);
    const read = readForm(form);
    // Bills are in naira, so only a naira account can pay one directly.
    const accounts = (await getAccounts(db)).filter(({ currency }) => currency === "NGN");
    const account = read.oneOf(
      "account",
      accounts.map((account) => account.id),
      "Choose an account.",
    );
    read.check();

    const bill = await store.getOne<Bill>(db, `bills/${id}`);
    // A second tap would otherwise pay the following month too.
    if (!bill || bill.due !== read.raw("due")) return refresh();

    const payment: Omit<Transaction, "id"> = {
      kind: "expense",
      amount: bill.amount,
      currency: "NGN",
      rate: null,
      naira: bill.amount,
      date: today(),
      account,
      toAccount: null,
      toAmount: null,
      category: bill.category,
      note: bill.name,
      tax: taxEffect("expense", bill.category, bill.amount, 0),
    };
    const due = nextDue(bill);
    await store.commit(db, [
      store.create(db, `transactions/${newId()}`, payment),
      ...effectWrites(db, effectsOfChange({ add: [payment] })),
      due
        ? store.update(db, `bills/${id}`, { due }, bill.updateTime)
        : store.remove(db, `bills/${id}`, bill.updateTime),
    ]);
    refresh();
  });
}

export async function removeBill(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    await store.commit(db, [store.remove(db, `bills/${readId(form)}`)]);
    refresh();
  });
}

/* Budgets */

export async function saveBudget(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const category = read.oneOf("category", expenseIds);
    const limit = read.money("limit");
    read.check();
    await store.commit(db, [store.upsert(db, `budgets/${category}`, { limit })]);
    refresh();
    return { saved: "Saved." };
  });
}

export async function removeBudget(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    await store.commit(db, [store.remove(db, `budgets/${readId(form)}`)]);
    refresh();
  });
}

/* Goals */

export async function saveGoal(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const name = read.text("name", "Give the goal a name.");
    const target = read.money("target");
    const due = read.raw("due") ? read.date("due", { min: today(), outside: "Choose a date in the future." }) : null;
    read.check();
    await store.commit(db, [
      form.has("id")
        ? store.update(db, `goals/${readId(form)}`, { name, target, due })
        : store.create(db, `goals/${newId()}`, { name, target, due, saved: 0 }),
    ]);
    refresh();
    return { saved: form.has("id") ? "Saved." : `${name} added.` };
  });
}

/** Goal money stays in the person's accounts. This only changes how much of it is spoken for. */
export async function moveGoalMoney(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const id = readId(form);
    const read = readForm(form);
    const amount = read.money("amount");
    read.check();
    const goal = await store.getOne<Goal>(db, `goals/${id}`);
    if (!goal) return { message: "This goal has already been deleted." };
    const saved = goal.saved + (form.get("move") === "out" ? -amount : amount);
    if (saved < 0) throw new InvalidForm({ amount: `There's only ${money(goal.saved)} in this goal.` });
    await store.commit(db, [store.update(db, `goals/${id}`, { saved }, goal.updateTime)]);
    refresh();
    return { saved: form.get("move") === "out" ? `${money(amount)} taken out.` : `${money(amount)} set aside.` };
  });
}

export async function removeGoal(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    await store.commit(db, [store.remove(db, `goals/${readId(form)}`)]);
    refresh();
  });
}

/* Settings */

export async function saveSettings(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const nextIncome = read.raw("nextIncome")
      ? read.date("nextIncome", { min: addDays(today(), 1), outside: "Choose a date after today." })
      : null;
    const taxRate = Number(read.raw("taxRate") || 0);
    if (!Number.isInteger(taxRate) || taxRate < 0 || taxRate > 60) {
      read.fail("taxRate", "Enter a whole number from 0 to 60.");
    }
    read.check();
    await store.commit(db, [store.upsert(db, "", { nextIncome, taxRate })]);
    refresh();
    return { saved: "Saved." };
  });
}

export async function savePreferences(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const read = readForm(form);
    const usualIncome = read.oneOf(
      "usualIncome",
      incomeKinds.map((kind) => kind.value),
    );
    const change: Data = { usualIncome };
    // Only asked once there's more than one account to choose from.
    if (form.has("defaultAccount")) {
      const ids = (await getAccounts(db)).map((account) => account.id);
      change.defaultAccount = read.oneOf("defaultAccount", ids, "Choose an account.");
    }
    read.check();
    await store.commit(db, [store.upsert(db, "", change)]);
    refresh();
    return { saved: "Preferences saved." };
  });
}

export async function loadSample(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    if ((await getAccounts(db)).length) return { message: "You already have accounts here." };
    const writes = Object.entries(sampleMoney(today())).map(([path, data]) => store.upsert(db, path, data));
    await store.commit(db, writes);
    refresh();
  });
}

async function deleteEverything(db: Db) {
  const documents = await Promise.all(
    COLLECTIONS.map(async (collection) =>
      (await store.list<{ id: string }>(db, collection)).map(({ id }) => store.remove(db, `${collection}/${id}`)),
    ),
  );
  await store.commitInBatches(db, [...documents.flat(), store.remove(db, "")]);
}

export async function clearMoney(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    await deleteEverything(db);
    refresh();
    redirect("/dashboard");
  });
}

/** Asks for the password again, so an unlocked phone isn't enough. */
export async function closeAccount(_previous: FormState, form: FormData) {
  return submit(form, async (db) => {
    const password = form.get("password");
    if (typeof password !== "string" || !password) throw new InvalidForm({ password: "Enter your password." });
    const user = (await getSession())!;
    const { idToken } = await checkPassword(user.email, password);
    await deleteEverything(db);
    await deleteAccount(idToken);
    await endSession();
    redirect("/");
  });
}
