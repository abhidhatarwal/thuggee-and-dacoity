import React from "react";
import type { Metadata } from "next";
import { InstitutionalPolicyView } from "@/components/layout/InstitutionalPolicyView";

export const metadata: Metadata = { title: "Privacy Policy" };
export const revalidate = 300;

export default function PrivacyPolicyPage() {
  return <InstitutionalPolicyView slug="privacy-policy" />;
}
