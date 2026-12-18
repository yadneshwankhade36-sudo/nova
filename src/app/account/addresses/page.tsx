import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AddressManager } from "@/components/account/address-manager";

export const metadata: Metadata = { title: "Addresses" };
export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const user = await requireUser("/account/addresses");
  const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: { id: "desc" } });

  return (
    <AddressManager
      addresses={addresses.map(({ id, fullName, mobile, email, line1, street, city, state, pincode }) => ({ id, fullName, mobile, email, line1, street, city, state, pincode }))}
    />
  );
}
