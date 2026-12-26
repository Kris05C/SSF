import { connection } from "next/server";
import { getBusinessSettings, listBranches, resolveBranchMapUrl } from "@/lib/branches";
import { BranchVisitBarClient } from "./BranchVisitBarClient";

export async function BranchVisitBar() {
  await connection();
  const branches = listBranches().map((b) => ({
    ...b,
    resolvedMapUrl: resolveBranchMapUrl(b),
  }));
  const settings = getBusinessSettings();

  return (
    <BranchVisitBarClient
      branches={branches}
      onlineManagerName={settings.manager_name || "Chandrabhan Ramsamujh Chaurasiya"}
    />
  );
}
