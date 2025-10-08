import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import EmailVerificationForm from "../../components/auth/EmailVerificationForm";

export default function EmailVerification() {
  return (
    <>
      <PageMeta
        title="Email Verification | Aqua Reach Hub"
        description="Verify your email address with the OTP sent to your inbox"
      />
      <AuthLayout>
        <EmailVerificationForm />
      </AuthLayout>
    </>
  );
}
