"use client";
import { useEffect } from "react";
import { initSite } from "@/lib/init";

export default function SiteScript() {
  useEffect(() => initSite(), []);
  return null;
}
