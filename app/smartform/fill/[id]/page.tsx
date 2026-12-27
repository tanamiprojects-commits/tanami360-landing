"use client";
import React from "react";
import FillClient from "@/components/smartform/SmartFormFillClient";
import { StudioTopBar, StudioLegalFooter } from "@/components/tanami/StudioChrome";

export default function SmartFormFillRoute() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      <StudioTopBar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <FillClient />
      </main>
      <StudioLegalFooter />
    </div>
  );
}