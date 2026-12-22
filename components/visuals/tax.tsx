const payments = [
  { client: "Acme Studio", amount: "$600.00 @ ₦1,452", held: "₦87,120" },
  { client: "Kolade & Co", amount: "₦350,000", held: "₦35,000" },
  { client: "Brightwave Ltd", amount: "£180.00 @ ₦1,935", held: "₦34,830" },
];

export function TaxVisual() {
  return (
    <div className="rounded-[22px] border border-line bg-card px-5 py-1.5 text-[15px] max-[339px]:px-3.5">
      <p className="flex justify-between gap-3 py-3.5 text-[13px] text-mute">
        <span>Client payments</span>
        <span>10% held back</span>
      </p>
      <ul>
        {payments.map(({ client, amount, held }) => (
          <li key={client} className="flex items-center gap-3 border-t border-line py-3">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{client}</span>
              <span className="block text-[13px] text-mute tabular-nums">{amount}</span>
            </span>
            <span className="font-semibold tabular-nums">{held}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-3 border-t border-line py-4 font-bold">
        <span>Tax set aside</span>
        <span className="tabular-nums">₦156,950</span>
      </p>
    </div>
  );
}
