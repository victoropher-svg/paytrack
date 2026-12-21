import type { PortableTextBlock } from "@portabletext/react";
import type { Post } from "../types";

let key = 0;
const nextKey = () => `b${(key++).toString(36)}`;

function block(style: "normal" | "h2" | "blockquote", text: string): PortableTextBlock {
  return {
    _type: "block",
    _key: nextKey(),
    style,
    markDefs: [],
    children: [{ _type: "span", _key: nextKey(), text, marks: [] }],
  };
}

const p = (text: string) => block("normal", text);
const h2 = (text: string) => block("h2", text);
const quote = (text: string) => block("blockquote", text);
const list = (...items: string[]): PortableTextBlock[] =>
  items.map((text) => ({ ...block("normal", text), listItem: "bullet", level: 1 }));

export const fallbackPosts: Post[] = [
  {
    title: "Your bank balance is not your budget",
    slug: "your-bank-balance-is-not-your-budget",
    excerpt: "A balance tells you what you have. It says nothing about who is already owed a share of it.",
    category: "Safe to spend",
    publishedAt: "2026-12-16T08:00:00+01:00",
    image: {
      src: "/images/salaried.jpg",
      alt: "Man in a yellow shirt checking a receipt and his phone",
      width: 792,
      height: 992,
      hotspot: { x: 0.5, y: 0.25 },
    },
    body: [
      p(
        "Open your banking app and it shows you one figure. Say it's ₦310,000. It's accurate, and it's the wrong number to plan a weekend with.",
      ),
      h2("Three claims come first"),
      p("Before you spend any of it, part of that balance is spoken for:"),
      ...list(
        "₦78,000 in bills that fall due before your next payment",
        "₦32,000 for the investment top-up you agreed with yourself",
        "₦15,500 towards your savings goals",
      ),
      p(
        "That leaves ₦184,500. Nothing left your account to get there. The money didn't change, only your picture of it did.",
      ),
      h2("Why the order matters"),
      p(
        "Most people save what's left at the end of the month. If the sum runs in the other direction, saving stops depending on willpower: it comes out first, and the number you see each morning already accounts for it.",
      ),
      quote("The useful question isn't “how much do I have?” It's “how much of this is still mine?”"),
      p(
        "That is the only calculation PayTrack puts on its home screen. Tap the number and every line of the sum is there, so you never have to take it on trust.",
      ),
    ],
  },
  {
    title: "Why every payment keeps its own exchange rate",
    slug: "every-payment-keeps-its-own-rate",
    excerpt: "Converting your whole history at today's rate rewrites the past. Here's the simple fix.",
    category: "Multi-currency",
    publishedAt: "2026-12-09T08:00:00+01:00",
    image: {
      src: "/images/multi-currency.jpg",
      alt: "Woman in a purple sweater smiling while working on a laptop",
      width: 792,
      height: 992,
      hotspot: { x: 0.5, y: 0.25 },
    },
    body: [
      p("A client pays you $600. At ₦1,452 to the dollar, that's ₦871,200 on the day it lands."),
      p(
        "Next month the rate moves. If your tracker converts everything at the current rate, last month's income changes too, even though nothing about last month did.",
      ),
      h2("Two numbers, two jobs"),
      ...list(
        "What you earned: the original amount at the rate on the day it arrived. This never changes.",
        "What you hold: the balance still in dollars, at today's rate. This moves, and it should.",
      ),
      p(
        "Mixing them up is how a good month quietly turns into a bad one on paper. Keeping them apart means your income history stays put while your dollar balance stays honest.",
      ),
      p("The rates here are sample figures, used throughout this concept site."),
    ],
  },
  {
    title: "Planning a month when you don't know what you'll earn",
    slug: "planning-with-irregular-income",
    excerpt: "Budgets assume a salary. Freelancers need something that starts from the money already in hand.",
    category: "Freelancers",
    publishedAt: "2026-12-02T08:00:00+01:00",
    image: {
      src: "/images/freelancer.jpg",
      alt: "Freelance designer sketching on a tablet",
      width: 792,
      height: 594,
      hotspot: { x: 0.5, y: 0.3 },
    },
    body: [
      p(
        "A monthly budget begins with income. If yours arrives in lumps, late, and in more than one currency, the first line of the spreadsheet is already a guess.",
      ),
      h2("Start from what has landed"),
      p(
        "An unpaid invoice isn't income yet. Plan with money that's in an account, and let sent invoices stay a hope until they clear.",
      ),
      h2("Let good months pay for slow ones"),
      p(
        "When a large payment arrives, set aside tax, then the rent share, then a buffer for a quiet month. What's left will look small next to the invoice. It will also still be there in three weeks.",
      ),
      h2("Review when money moves"),
      p(
        "Without a payday, the 25th means nothing. Check your plan each time you're paid. It takes less time than chasing the invoice did.",
      ),
    ],
  },
];
