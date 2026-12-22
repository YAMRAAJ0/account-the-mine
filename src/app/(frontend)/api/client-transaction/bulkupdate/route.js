import payload from "payload";

export const POST = async (req) => {
  try {
    const transactions = await req.json(); // frontend JSON body
    const errors = [];
    const updated = [];

    for (const tx of transactions) {
      try {
        console.log("Searching transaction:", tx);

        const existing = await payload.find({
          collection: "client-transaction",
          where: {
            clientName: { equals: tx.clientName },             // client ID
            totalAmount: { equals: Number(tx.totalAmount) },   // ensure number
          },
          limit: 1,
        });

        if (!existing.docs.length) {
          errors.push({ row: tx, error: "Transaction not found" });
          continue;
        }

        const doc = existing.docs[0];

        const updatedDoc = await payload.update({
          collection: "client-transaction",
          id: doc.id,
          data: { description: tx.description },
        });

        updated.push(updatedDoc);
      } catch (err) {
        errors.push({ row: tx, error: err.message });
      }
    }

    return new Response(JSON.stringify({ updated, errors }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
