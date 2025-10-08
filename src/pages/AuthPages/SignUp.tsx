import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignUpForm from "../../components/auth/SignUpForm";

export default function SignUp() {
  return (
    <>
      <PageMeta
        title="Sign Up | AquaHub - Clean Water for Communities"
        description="Create your AquaHub account and help us bring clean water to communities in need around the world."
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
