import { SignUp } from "@clerk/clerk-react";
import AuthLayout from "../components/AuthLayout";

export const SignUpPage = () => (
  <AuthLayout title="Create your vault" subtitle="One account. Every password, safely in one place.">
    <SignUp path="/sign-up" routing="path" signInUrl="/sign-in" />
  </AuthLayout>
);

export default SignUpPage;
