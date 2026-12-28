import React from "react";
import type { Metadata } from "next";
import { InstitutionalPolicyView } from "@/components/layout/InstitutionalPolicyView";

export const metadata: Metadata = { title: "Terms of Use" };
export const revalidate = 300;

export default function TermsOfUsePage() {
  return <InstitutionalPolicyView slug="terms-of-use" />;
}
