import { FaExchangeAlt, FaWallet, FaReceipt, FaUserShield } from "react-icons/fa";
export const cardData = {
    admin: [
      { icon: <FaReceipt size={65} />, title: "Expenses", text: "Track and manage expenses", path: "/expense", bg: "" },
      { icon: <FaExchangeAlt size={60} />, title: "Clients Transaction", text: "View all client transactions", path: "/client/transaction/add", bg: "bg-warning" },
      { icon: <FaExchangeAlt size={60} />, title: "Vendor Transactions", text: "View all vendor transactions", path: "/vendor/transaction", bg: "bg-dark" },
      { icon: <FaWallet size={60} />, title: "Client Accounts", text: "Manage client accounts", path: "/client/account", bg: "bg-warning" },
      { icon: <FaWallet size={60} />, title: "Vendor Accounts", text: "Manage vendor accounts", path: "/vendor/account", bg: "bg-dark" },
      { icon: <FaReceipt size={65} />, title: "Cash Management", text: "Track and manage cash", path: "/account", bg: "bg-dark" },
      { icon: <FaUserShield size={60} />, title: "Access Control", text: "Manage users, roles & permissions", path: "/access-control", bg: "bg-dark" },
    ],
    manager: [
      { icon: <FaExchangeAlt size={60} />, title: "Clients Transaction", text: "View all client transactions", path: "/client/transaction/add", bg: "bg-warning" },
      { icon: <FaExchangeAlt size={60} />, title: "Vendor Transactions", text: "View all vendor transactions", path: "/vendor/transaction", bg: "bg-dark" },
      { icon: <FaWallet size={60} />, title: "Client Accounts", text: "Manage client accounts", path: "/client/account", bg: "bg-warning" },
      { icon: <FaWallet size={60} />, title: "Vendor Accounts", text: "Manage vendor accounts", path: "/vendor/account", bg: "bg-dark" },
      { icon: <FaReceipt size={65} />, title: "Cash Management", text: "Track and manage cash", path: "/account", bg: "bg-dark" },
    ],
    staff: [
      { icon: <FaExchangeAlt size={60} />, title: "Clients Transaction", text: "View all client transactions", path: "/client/transaction/add", bg: "bg-warning" },
      { icon: <FaExchangeAlt size={60} />, title: "Vendor Transactions", text: "View all vendor transactions", path: "/vendor/transaction", bg: "bg-dark" },
      { icon: <FaWallet size={60} />, title: "Client Accounts", text: "Manage client accounts", path: "/client/account", bg: "bg-warning" },
      { icon: <FaWallet size={60} />, title: "Vendor Accounts", text: "Manage vendor accounts", path: "/vendor/account", bg: "bg-dark" },
    ],
    guest: [
      { icon: <FaReceipt size={65} />, title: "Client Transaction", text: "Add a client transaction", path: "/client/transaction/add-voucher", bg: "bg-warning" },
      { icon: <FaWallet size={60} />, title: "Add Account", text: "Create a new account", path: "/client/account/add", bg: "bg-warning" },
    ],
  };