"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Typography";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/lib/apiClient";

const schema = yup.object({
  name: yup.string().trim().required("Your name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().min(8, "Password must be at least 8 characters").required("Password is required"),
  confirmPassword: yup.string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerAccount } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const {
    formState: { isSubmitting, isValid },
  } = methods;

  const onSubmit = async (data: { name: string; email: string; password: string }) => {
    setFormError(null);
    try {
      await registerAccount({ email: data.email, password: data.password, displayName: data.name });
      router.replace("/onboarding");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not create your account. Try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <Text variant="p" className="mb-6 text-center text-gray-600">
        Create your account to get started.
      </Text>
      <Card title="Register" className="w-full max-w-md">
        <form className="flex flex-col gap-4" onSubmit={methods.handleSubmit(onSubmit)} noValidate>
          <Input
            label="Your name"
            type="text"
            autoComplete="name"
            {...methods.register("name")}
            error={methods.formState.errors.name?.message}
          />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            {...methods.register("email")}
            error={methods.formState.errors.email?.message}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            {...methods.register("password")}
            error={methods.formState.errors.password?.message}
          />
          <Input
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            {...methods.register("confirmPassword")}
            error={methods.formState.errors.confirmPassword?.message}
          />
          {formError && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</p>}
          <Button
            type="submit"
            className="w-full mt-2"
            disabled={isSubmitting || !isValid}
            loading={isSubmitting}
          >
            Create Account
          </Button>
          <div className="flex flex-col items-center mt-4 gap-2">
            <span className="text-xs text-gray-500">Already have an account?
              <a href="/login" className="ml-1 text-blue-600 hover:underline">Sign In</a>
            </span>
          </div>
        </form>
      </Card>
    </div>
  );
}
