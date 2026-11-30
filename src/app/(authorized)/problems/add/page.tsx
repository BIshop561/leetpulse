"use client";

import toast from "react-hot-toast";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { MouseEvent, ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";

const SUGGESTED_TAGS = [
  "array",
  "hash map",
  "two pointers",
  "sliding window",
  "binary search",
  "trees",
  "graph",
  "dynamic programming",
];

export default function AddQuestion() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    problemNo: "",
    tags: "",
    notes: "",
  });

  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const activeTags = formData.tags
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  function toggleSuggestedTag(tag: string) {
    const exists = activeTags.includes(tag);
    const next = exists
      ? activeTags.filter((t) => t !== tag)
      : [...activeTags, tag];
    setFormData((prev) => ({ ...prev, tags: next.join(", ") }));
  }

  async function handleSubmit(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    if (!(Number(formData.problemNo) > 0)) {
      toast.error("Please enter a valid question number.");
      return;
    }

    setLoading(true);
    try {
      const cleanedTags = formData.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await fetch("/api/problem/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          problemNo: formData.problemNo.trim(),
          tags: cleanedTags,
          notes: formData.notes.trim(),
        }),
      });
      const data = await res.json();

      if (data.error === "Session expired! Please login again") {
        router.push("/login");
        return;
      }

      if (!res.ok) {
        toast.error(String(data.error) || "Please try again");
        return;
      }

      toast.success(data.success);
      router.push("/review");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleCancel(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    setFormData({
      problemNo: "",
      tags: "",
      notes: "",
    });
  }

  return (
    <div className="max-w-2xl w-full mx-auto px-4 sm:px-6 py-8 pb-24 sm:pb-12 flex flex-col gap-6">
      <div>
        <h1 className="font-bold text-text_primary text-2xl tracking-tight">
          Add Problem
        </h1>
        <p className="text-sm text-text_muted mt-0.5">
          Enter a LeetCode problem number to schedule it in your 20-slot review
          queue.
        </p>
      </div>

      <form className="rounded-xl border border-border bg-bg1 p-6 flex flex-col gap-5">
        <Input
          label="LeetCode Problem Number"
          name="problemNo"
          type="text"
          value={formData.problemNo}
          onChange={handleChange}
          placeholder="e.g. 1, 15, 301 (required)"
        />

        <div className="flex flex-col gap-2">
          <Input
            label="Topics / Tags (comma separated)"
            name="tags"
            type="text"
            value={formData.tags}
            onChange={handleChange}
            placeholder="e.g. array, two pointers"
          />
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {SUGGESTED_TAGS.map((tag) => {
              const selected = activeTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleSuggestedTag(tag)}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                    selected
                      ? "bg-accent text-text_contrast font-medium"
                      : "bg-bg2/70 text-text_muted hover:text-text_primary"
                  }`}
                >
                  {selected ? `✓ ${tag}` : `+ ${tag}`}
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Personal Notes (optional)"
          name="notes"
          type="text"
          value={formData.notes}
          onChange={handleChange}
          placeholder="Key intuition or edge cases to remember"
        />

        <div className="flex flex-row justify-end items-center gap-3 pt-2">
          <Button
            variant="tertiary"
            size="big"
            text="Clear"
            onClick={handleCancel}
            type="reset"
          />
          <Button
            variant="primary"
            size="big"
            text={loading ? "Adding..." : "Add to Queue"}
            onClick={handleSubmit}
            loading={loading}
            type="submit"
          />
        </div>
      </form>
    </div>
  );
}
