import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { promises as fs } from "fs";
import path from "path";
import { readCatalog } from "@/lib/catalog";
import { AccountView } from "@/components/AccountView";

export const dynamic = "force-dynamic";

interface StoredUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export default async function AccountPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("solene_session")?.value;
  if (!token) {
    redirect("/login");
  }

  let matchedUser: StoredUser | null = null;
  try {
    const parsed = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    const usersPath = path.join(process.cwd(), "data", "users.json");
    const raw = await fs.readFile(usersPath, "utf-8");
    const users: StoredUser[] = JSON.parse(raw);
    matchedUser =
      users.find((u) => u.id === parsed.id && u.email === parsed.email) || null;
  } catch {
    matchedUser = null;
  }

  if (!matchedUser) {
    redirect("/login");
  }

  const products = await readCatalog();
  return <AccountView user={matchedUser} allProducts={products} />;
}
