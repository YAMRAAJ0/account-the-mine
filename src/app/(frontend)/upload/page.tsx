'use client'
import React from "react";
import BulkUpload from "./account/page";
import BulkTransactionUpload from "./bulkvoucher/page";

export default function Upload() {
  return (
    <div className=" flex items-center justify-center bg-gray-50 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl">
        <div className="bg-white shadow-lg rounded-2xl p-6 text-center">
          <BulkUpload />
        </div>
        <div className="bg-white shadow-lg rounded-2xl p-6 text-center">
          <BulkTransactionUpload />
        </div>
      </div>
    </div>
  );
}
