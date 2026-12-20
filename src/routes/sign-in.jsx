import { SignIn } from "@clerk/clerk-react";
import AuthLayout from "../components/AuthLayout";

export const SignInPage = () => (
  <AuthLayout title="Welcome back" subtitle="Sign in to open your vault.">
    <SignIn path="/sign-in" routing="path" signUpUrl="/sign-up" />
  </AuthLayout>
);

export default SignInPage;
