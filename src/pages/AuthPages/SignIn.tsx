import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="Sign In | AquaHub - Clean Water for Communities"
        description="Sign in to your AquaHub account and join our mission to bring clean water to communities worldwide."
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
