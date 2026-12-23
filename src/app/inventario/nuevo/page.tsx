import { AppShell } from "@/components/AppShell";
import { ItemForm } from "@/components/ItemForm";
import { requireRole } from "@/lib/auth";
import { listAssignableUsers, listMinistries } from "@/lib/queries";

export default async function NewItemPage() {
  const user = await requireRole(["admin", "leader"]);
  const ministries = await listMinistries();
  const people = await listAssignableUsers(user);
  return (
    <AppShell user={user} current="/inventario">
      <h1>Registrar equipo</h1>
      <p className="lead">Complete los datos del artículo. Podrá editarlos después.</p>
      <ItemForm user={user} ministries={ministries} people={people} />
    </AppShell>
  );
}
