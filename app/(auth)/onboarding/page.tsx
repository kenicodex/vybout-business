"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { RequireAuth } from "@/components/system/RequireAuth";
import { LoadingBlock, ErrorBlock, inputClass } from "@/components/business";
import { businessService } from "@/services/businessService";
import { ApiError } from "@/lib/apiClient";
import { LISTING_CATEGORIES } from "@/types/business";
import { businessSchema, verificationSchema, type BusinessFormData, type VerificationFormData } from "@/lib/yupSchemas/businessSchemas";
import type { MyBusiness } from "@/lib/api/types";

// Onboarding: create the business (the caller becomes OWNER), then optionally submit
// verification. Both steps call the backend; nothing is stored locally.
export default function OnboardingPage() {
  return (
    <RequireAuth>
      <OnboardingFlow />
    </RequireAuth>
  );
}

function OnboardingFlow() {
  const router = useRouter();
  const [state, setState] = useState<{ loading: boolean; error: string | null; business: MyBusiness | null }>({
    loading: true,
    error: null,
    business: null,
  });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const list = await businessService.listMine();
      setState({ loading: false, error: null, business: list[0] ?? null });
    } catch (err) {
      setState({ loading: false, error: err instanceof ApiError ? err.message : "Could not load your business.", business: null });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (state.loading) return <LoadingBlock />;
  if (state.error) return <ErrorBlock message={state.error} onRetry={load} />;

  if (!state.business) {
    return <CreateBusinessForm onCreated={load} />;
  }
  return <VerificationStep business={state.business} onDone={() => router.replace("/")} onChanged={load} />;
}

function CreateBusinessForm({ onCreated }: { onCreated: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const methods = useForm<BusinessFormData>({
    resolver: yupResolver(businessSchema) as never,
    mode: "onChange",
    defaultValues: { name: "", category: LISTING_CATEGORIES[0], description: "" },
  });
  const { formState: { isSubmitting, isValid, errors } } = methods;

  const onSubmit = async (data: BusinessFormData) => {
    setFormError(null);
    try {
      await businessService.create({
        name: data.name,
        category: data.category,
        description: data.description || undefined,
      });
      onCreated();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not create your business.");
    }
  };

  return (
    <Card title="Set up your business" className="w-full max-w-md">
      <form className="flex flex-col gap-4" onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Input label="Business name" {...methods.register("name")} error={errors.name?.message} />
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-gray-700">Category</span>
          <select className={inputClass} {...methods.register("category")}>
            {LISTING_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.category && <span className="text-xs text-red-600">{errors.category.message}</span>}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-gray-700">Description (optional)</span>
          <textarea rows={3} className={inputClass} {...methods.register("description")} />
          {errors.description && <span className="text-xs text-red-600">{errors.description.message}</span>}
        </label>
        {formError && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting || !isValid} loading={isSubmitting}>
          Create business
        </Button>
      </form>
    </Card>
  );
}

function VerificationStep({
  business,
  onDone,
  onChanged,
}: {
  business: MyBusiness;
  onDone: () => void;
  onChanged: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const methods = useForm<VerificationFormData>({
    resolver: yupResolver(verificationSchema) as never,
    mode: "onChange",
    defaultValues: { legalName: business.name, registrationNo: "", documentUrl: "" },
  });
  const { formState: { isSubmitting, isValid, errors } } = methods;

  const submit = async (data: VerificationFormData) => {
    setFormError(null);
    try {
      await businessService.submitVerification(business.id, {
        legalName: data.legalName,
        registrationNo: data.registrationNo || undefined,
        documentUrl: data.documentUrl || undefined,
      });
      onChanged();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not submit verification.");
    }
  };

  if (business.verification === "VERIFIED") {
    return (
      <Card title="Business verified" className="w-full max-w-md">
        <p className="mb-4 text-sm text-gray-600">{business.name} is verified.</p>
        <Button className="w-full" onClick={onDone}>Go to dashboard</Button>
      </Card>
    );
  }
  if (business.verification === "PENDING") {
    return (
      <Card title="Verification in review" className="w-full max-w-md">
        <p className="mb-4 text-sm text-gray-600">We received your documents for {business.name}. We will review them shortly.</p>
        <Button className="w-full" onClick={onDone}>Go to dashboard</Button>
      </Card>
    );
  }

  return (
    <Card title="Verify your business" className="w-full max-w-md">
      <p className="mb-4 text-sm text-gray-600">
        {business.verification === "REJECTED"
          ? "Your last verification was rejected. You can submit it again."
          : "Verification is optional for now, but verified businesses are shown with a badge."}
      </p>
      <form className="flex flex-col gap-4" onSubmit={methods.handleSubmit(submit)} noValidate>
        <Input label="Legal name" {...methods.register("legalName")} error={errors.legalName?.message} />
        <Input label="Registration number (optional)" {...methods.register("registrationNo")} error={errors.registrationNo?.message} />
        <Input
          label="Link to registration document (optional)"
          placeholder="https://"
          {...methods.register("documentUrl")}
          error={errors.documentUrl?.message}
        />
        <p className="text-xs text-gray-500">Document upload is not connected yet. Paste a link to the document.</p>
        {formError && <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">{formError}</p>}
        <Button type="submit" className="w-full" disabled={isSubmitting || !isValid} loading={isSubmitting}>
          Submit for verification
        </Button>
        <Button type="button" variant="outline" className="w-full" onClick={onDone}>Skip for now</Button>
      </form>
    </Card>
  );
}
