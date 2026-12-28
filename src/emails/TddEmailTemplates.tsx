import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface BaseEmailProps {
  previewText: string;
  heading: string;
  bodyParagraphs: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}

export function TddInstitutionalEmail({
  previewText,
  heading,
  bodyParagraphs,
  ctaLabel,
  ctaUrl,
  footerNote = "Thuggee and Dacoity Department (TDD) — Insight Unveiled. Independent Research & Strategic Analysis.",
}: BaseEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={{ backgroundColor: "#EDE7DB", fontFamily: "Courier New, Courier, Georgia, monospace", margin: 0, padding: "24px 0" }}>
        <Container style={{ backgroundColor: "#E4DDD0", border: "1px solid #2C1E12", maxWidth: "600px", margin: "0 auto" }}>
          <Section style={{ backgroundColor: "#2C1E12", padding: "24px 28px", borderBottom: "2px solid #111111" }}>
            <Text style={{ color: "#CFC0A3", fontSize: "10px", letterSpacing: "2px", margin: "0 0 6px 0", textTransform: "uppercase" }}>
              TDD · INSIGHT UNVEILED
            </Text>
            <Heading style={{ color: "#EDE7DB", fontFamily: "Courier New, Courier, monospace", fontSize: "18px", fontWeight: 700, letterSpacing: "1px", margin: 0, textTransform: "uppercase" }}>
              Thuggee and Dacoity Department
            </Heading>
          </Section>

          <Section style={{ padding: "28px" }}>
            <Heading style={{ color: "#111111", fontFamily: "Georgia, serif", fontSize: "20px", margin: "0 0 16px 0" }}>
              {heading}
            </Heading>
            {bodyParagraphs.map((paragraph, idx) => (
              <Text key={idx} style={{ color: "#111111", fontSize: "14px", lineHeight: "1.65", margin: "0 0 14px 0" }}>
                {paragraph}
              </Text>
            ))}
            {ctaLabel && ctaUrl && (
              <Section style={{ margin: "24px 0" }}>
                <Button
                  href={ctaUrl}
                  style={{
                    backgroundColor: "#2C1E12",
                    color: "#EDE7DB",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                    padding: "12px 22px",
                    textDecoration: "none",
                    textTransform: "uppercase",
                    border: "1px solid #111111",
                  }}
                >
                  {ctaLabel}
                </Button>
              </Section>
            )}
            <Hr style={{ borderColor: "#4A3522", margin: "24px 0" }} />
            <Text style={{ color: "#4A3522", fontSize: "11px", lineHeight: "1.5", margin: 0 }}>
              {footerNote}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
