export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function getTripDaysCount(trip) {
  if (trip.startDate && trip.endDate) {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start) {
      return Math.floor((end - start) / 86400000) + 1;
    }
  }
  const uniqueDates = new Set(trip.expenses.map((e) => e.date).filter(Boolean));
  return Math.max(uniqueDates.size, 1);
}

export function computeBalances(trip) {
  const stats = {};
  for (const m of trip.members) {
    stats[m] = { paid: 0, share: 0, net: 0 };
  }

  for (const exp of trip.expenses) {
    if (!stats[exp.paidBy]) stats[exp.paidBy] = { paid: 0, share: 0, net: 0 };
    stats[exp.paidBy].paid += exp.amount;

    for (const sp of exp.splits || []) {
      if (!stats[sp.member]) stats[sp.member] = { paid: 0, share: 0, net: 0 };
      stats[sp.member].share += sp.amount;
    }
  }

  for (const m of Object.keys(stats)) {
    stats[m].net = stats[m].paid - stats[m].share;
  }

  const debtors = [];
  const creditors = [];
  for (const [member, s] of Object.entries(stats)) {
    if (s.net < -0.01) debtors.push({ member, amt: -s.net });
    else if (s.net > 0.01) creditors.push({ member, amt: s.net });
  }

  debtors.sort((a, b) => b.amt - a.amt);
  creditors.sort((a, b) => b.amt - a.amt);

  const settlements = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    settlements.push({
      key: `${debtors[i].member}->${creditors[j].member}:${pay.toFixed(2)}`,
      from: debtors[i].member,
      to: creditors[j].member,
      amount: pay
    });
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt < 0.01) i++;
    if (creditors[j].amt < 0.01) j++;
  }

  return { stats, settlements };
}
