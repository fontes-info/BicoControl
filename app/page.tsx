import { AppLoader } from "@/components/AppLoader";

export default function Page() {
  return (
    <>
      <AppLoader />
      <noscript>O BicoControl precisa de JavaScript para funcionar.</noscript>
    </>
  );
}
