"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, MessageSquare, ShieldCheck, Send, AlertCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(1, "Please select a desk subject"),
  message: z.string().min(10, "Message must be at least 10 characters long"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState<ContactFormData | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "news-tip",
      message: "",
    },
  });

  const onSubmit = (data: ContactFormData) => {
    setSubmittedData(data);
    setSubmitted(true);
    reset();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E53935] bg-[#E53935]/10 px-3 py-1 rounded border border-[#E53935]/30">
          Newsroom Desk
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white">
          Contact Cricket Hustle
        </h1>
        <p className="text-xs sm:text-sm text-[#A3A8B3] leading-relaxed">
          Have an IPL trade scoop, a tactical article pitch, or an editorial inquiry? Reach out directly to our desk editors.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Contact Info (5 Cols) */}
        <div className="md:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#20242C] border border-[#303640] space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#E53935]" />
              Direct Contacts
            </h3>
            <div className="text-xs space-y-2 text-[#A3A8B3]">
              <p>
                <strong className="text-white block">General Newsroom:</strong>
                editor@crickethustle.com
              </p>
              <p>
                <strong className="text-white block">Trade Desk Scoop:</strong>
                transfers@crickethustle.com
              </p>
              <p>
                <strong className="text-white block">Media & Partnerships:</strong>
                commercial@crickethustle.com
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#20242C] border border-[#303640] space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Source Protection
            </h4>
            <p className="text-xs text-[#A3A8B3] leading-relaxed">
              We uphold strict journalistic confidentiality for franchise whistleblowers and player representatives under standard editorial shield ethics.
            </p>
          </div>
        </div>

        {/* Message Form (7 Cols) */}
        <div className="md:col-span-7">
          <div className="p-6 sm:p-8 rounded-2xl bg-[#20242C] border border-[#303640]">
            {submitted && submittedData ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-lg text-white">
                  Message Logged Successfully (Demo Mode)
                </h3>
                <p className="text-xs text-[#A3A8B3] max-w-sm mx-auto">
                  Thank you, <strong>{submittedData.name}</strong>. Your message under desk subject &ldquo;{submittedData.subject}&rdquo; has been received in local demonstration mode.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs text-[#E53935] font-bold hover:underline"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
                <div>
                  <label className="block text-white font-bold mb-1">Your Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Rahul Sharma"
                    {...register("name")}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  />
                  {errors.name && (
                    <p className="text-rose-400 text-[11px] mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-white font-bold mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. rahul@example.com"
                    {...register("email")}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  />
                  {errors.email && (
                    <p className="text-rose-400 text-[11px] mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-white font-bold mb-1">Subject Desk</label>
                  <select
                    {...register("subject")}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  >
                    <option value="news-tip">Confidential Trade Tip / News Scoop</option>
                    <option value="pitch">Editorial Article Pitch</option>
                    <option value="auction">Auction Simulator Feedback</option>
                    <option value="partnership">Sponsorship & Brand Collaboration</option>
                    <option value="general">General Inquiry</option>
                  </select>
                  {errors.subject && (
                    <p className="text-rose-400 text-[11px] mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-white font-bold mb-1">Your Message</label>
                  <textarea
                    rows={5}
                    placeholder="Provide details or confidential briefing..."
                    {...register("message")}
                    className="w-full bg-[#111318] border border-[#303640] rounded p-2.5 text-white focus:outline-none focus:border-[#E53935]"
                  />
                  {errors.message && (
                    <p className="text-rose-400 text-[11px] mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <div className="p-2.5 bg-[#191D25] rounded border border-[#303640] text-[11px] text-[#A3A8B3]">
                  Demo notice: Form validated with Zod & React Hook Form. Submissions are processed locally in Phase 1.
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-[#E53935] hover:bg-[#C62828] text-white font-bold py-3 px-4 rounded text-sm transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
