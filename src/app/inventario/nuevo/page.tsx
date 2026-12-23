import { AppShell } from "@/components/AppShell";
import { ItemForm } from "@/components/ItemForm";
import { PageHeader } from "@/components/PageHeader";
import { requireRole } from "@/lib/auth";
import { listAssignableUsers, listMinistries } from "@/lib/queries";

export default async function NewItemPage() {
  const user = await requireRole(["admin", "leader"]);
  const ministries = await listMinistries();
  const people = await listAssignableUsers(user);
  return (
    <AppShell user={user} current="/inventario">
      <PageHeader title="Registrar equipo" lead="Complete los datos del artículo. Podrá editarlos después." />
      <ItemForm user={user} ministries={ministries} people={people} />
    </AppShell>
  );
}
