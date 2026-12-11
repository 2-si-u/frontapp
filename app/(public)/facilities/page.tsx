import { Suspense } from "react";
import FacilitiesPage from "./_components/FacilitiesPage";

export default function Page() {
  return <Suspense fallback={null}><FacilitiesPage /></Suspense>;
}
