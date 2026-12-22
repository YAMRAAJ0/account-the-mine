//api/clientaccounts/route.js
import { getPayload } from "payload";
import config from "@payload-config";
import { NextResponse } from "next/server";

export async function POST(req) {
  const payload = await getPayload({ config });

  if (!payload.db) {
    await payload.init({
      secret: process.env.PAYLOAD_SECRET,
      mongoURL: process.env.MONGODB_URI,
      config,
    });
  }

  const body = await req.json();

  // Extract and normalize values
  const clientName = (body.clientName || "").trim().toLowerCase();
  const state = (body.state || "").trim().toLowerCase();
  const district = (body.district || "").trim().toLowerCase();
  const tehsil = (body.tehsil || "").trim().toLowerCase();
  const near_village = (body.near_village || "").trim().toLowerCase();

  // Check for existing record with same group of fields
  const existing = await payload.find({
    collection: "client-accounts",
    where: {
      and: [
        { clientName: { equals: clientName || "" } },
        { state: { equals: state || "" } },
        { district: { equals: district || "" } },
        { tehsil: { equals: tehsil || "" } },
        { near_village: { equals: near_village || "" } },
      ],
    },
  });

  if (existing.totalDocs > 0) {
    return NextResponse.json(
      { error: "Duplicate account for same name & location" },
      { status: 409 }
    );
  }

  // Create new record
  const created = await payload.create({
    collection: "client-accounts",
    data: {
      ...body,
      clientName,
      state,
      district,
      tehsil,
      near_village,
    },
  });

  return NextResponse.json(created, { status: 201 });
}
