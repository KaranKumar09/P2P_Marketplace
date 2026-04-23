import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import SignupComponent from "./component";

export default async function SignupPage() {
  const session = await getServerSession();
  if (session) {
    redirect("/");
  }

  return <SignupComponent />;
}
