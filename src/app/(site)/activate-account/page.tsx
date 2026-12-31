import { AccountSetup } from "@/components/auth/AccountSetup";


interface ActivateAccountPageProps {
  searchParams: Promise<{
    token?: string | string[];
  }>;
}


export default async function ActivateAccountPage({
  searchParams,
}: ActivateAccountPageProps) {
  const params = await searchParams;

  const token =
    typeof params.token === "string" ? params.token : "";

  return (
    <main>
      <AccountSetup token={token} />;
    </main>
  )
}
