import { getCurrentUser } from "@/lib/learner";
import { Navbar } from "@/components/Navbar";

export async function NavbarLoader() {
  const user = await getCurrentUser();
  return <Navbar key={user?.id ?? "guest"} initialUser={user} />;
}
