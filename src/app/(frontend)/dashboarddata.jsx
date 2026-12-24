import { FaExchangeAlt, FaWallet, FaReceipt, FaUserShield } from "react-icons/fa";

export const cardData = {
  admin: [
    { icon: <FaWallet size={60} />, title: "Accounts", text: "Manage client & vendor accounts", path: "/accounts", bg: "bg-warning" },
    { icon: <FaExchangeAlt size={60} />, title: "Transactions", text: "Manage all client & vendor transactions", path: "/transactions", bg: "bg-dark" },
    { icon: <FaReceipt size={65} />, title: "Expenses", text: "Track and manage expenses", path: "/expense", bg: "" },
    { icon: <FaReceipt size={65} />, title: "Cash Management", text: "Track and manage cash", path: "/account", bg: "bg-dark" },
    { icon: <FaUserShield size={60} />, title: "Access Control", text: "Manage users, roles & permissions", path: "/access-control", bg: "bg-dark" },
  ],
  manager: [
    { icon: <FaWallet size={60} />, title: "Accounts", text: "Manage client & vendor accounts", path: "/accounts", bg: "bg-warning" },
    { icon: <FaExchangeAlt size={60} />, title: "Transactions", text: "Manage all client & vendor transactions", path: "/transactions", bg: "bg-dark" },
    { icon: <FaReceipt size={65} />, title: "Cash Management", text: "Track and manage cash", path: "/account", bg: "bg-dark" },
  ],
  staff: [
    { icon: <FaWallet size={60} />, title: "Accounts", text: "Manage client & vendor accounts", path: "/accounts", bg: "bg-warning" },
    { icon: <FaExchangeAlt size={60} />, title: "Transactions", text: "Manage all client & vendor transactions", path: "/transactions", bg: "bg-dark" },
  ],
  guest: [
    { icon: <FaReceipt size={65} />, title: "Client Transaction", text: "Add a client transaction", path: "/client/transaction/add-voucher", bg: "bg-warning" },
    { icon: <FaWallet size={60} />, title: "Add Account", text: "Create a new account", path: "/client/account/add", bg: "bg-warning" },
  ],
};
