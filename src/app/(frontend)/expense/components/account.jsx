"use client";
import React from "react";

function AccountSummary({ name, total, accounts, onClickAccount }) {
  return (
    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 rounded-2xl shadow-lg mb-6 text-white">
     <h3 className="text-2xl font-bold mb-6 flex items-center justify-between">
  <span>{name}</span>
  <span className="text-3xl font-extrabold">₹ {total.toLocaleString()}</span>
</h3>


      <div className="grid md:grid-cols-2 gap-4">
        {accounts.map((acc, index) => (
          <div
            key={index}
            onClick={() => onClickAccount(acc.type)} 
            className="cursor-pointer bg-white/10 hover:bg-white/20 rounded-xl px-4 py-2 transition shadow-md flex items-center justify-between"
          >
            <p className="text-lg font-medium">{acc.label}:</p>
            <p className="text-xl font-bold">₹ {acc.balance.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}


export default function Account({ expense, onAccountClick }) {
  // Compute balances
  const balances = expense.reduce(
    (acc, exp) => {
      const account = exp.accountTransactions?.account;
      const amount = parseFloat(exp.accountTransactions?.amount) || 0;

      if (account === "accountA") acc.accountA += amount;
      if (account === "accountB") acc.accountB += amount;

      acc.total += amount;
      return acc;
    },
    { accountA: 0, accountB: 0, total: 0 }
  );

  const accounts = [
    {
      type: "accountA",
      label: "Account A, To Home",
      balance: balances.accountA,
    },
    {
      type: "accountB",
      label: "Account B, To Me",
      balance: balances.accountB,
    },
  ];

  return (
    <div className="mx-auto">
      <AccountSummary
        name="Main Account"
        total={balances.total}
        accounts={accounts}
        onClickAccount={onAccountClick}
      />
    </div>
  );
}

