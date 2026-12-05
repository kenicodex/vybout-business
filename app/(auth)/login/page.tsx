"use client";
import { useEffect, useState } from "react";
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
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
});

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    setExpired(new URLSearchParams(window.location.search).has("expired"));
  }, []);

  const methods = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
  });

  const {
    formState: { isSubmitting, isValid },
  } = methods;

  const onSubmit = async (data: { email: string; password: string }) => {
    setFormError(null);
    try {
      await login(data.email, data.password);
      router.replace("/");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not sign in. Try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Text variant="p" className="mb-6 text-center text-gray-600">
        Welcome back! Please sign in to your account.
      </Text>
      <Card title="Login" className="w-full max-w-md">
        {expired && (
          <p className="mb-3 rounded bg-yellow-50 p-2 text-sm text-yellow-800">Your session has ended. Please sign in again.</p>
        )}
        <form className="flex flex-col gap-4" onSubmit={methods.handleSubmit(onSubmit)} noValidate>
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
            autoComplete="current-password"
            {...methods.register("password")}
            error={methods.formState.errors.password?.message}
          />
          {formError && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</p>}
          <Button
            type="submit"
            className="w-full mt-2"
            disabled={isSubmitting || !isValid}
            loading={isSubmitting}
          >
            Sign In
          </Button>
          <div className="flex flex-col items-center mt-4 gap-2">
            <a href="/forgot-password" className="text-sm text-blue-600 hover:underline">Forgot password?</a>
            <span className="text-xs text-gray-500">Don&apos;t have an account?
              <a href="/register" className="ml-1 text-blue-600 hover:underline">Create account</a>
            </span>
          </div>
        </form>
      </Card>
    </div>
  );
}
