import { connection } from "next/server";
import { getBusinessSettings, listBranches, resolveBranchMapUrl } from "@/lib/branches";
import { BranchVisitBarClient } from "./BranchVisitBarClient";

export async function BranchVisitBar() {
  await connection();
  const [rawBranches, settings] = await Promise.all([
    listBranches(),
    getBusinessSettings(),
  ]);

  const branches = rawBranches.map((b) => ({
    ...b,
    resolvedMapUrl: resolveBranchMapUrl(b),
  }));

  return (
    <BranchVisitBarClient
      branches={branches}
      onlineManagerName={settings.manager_name || "Chandrabhan Ramsamujh Chaurasiya"}
    />
  );
}
