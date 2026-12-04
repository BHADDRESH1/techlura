"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { WebsiteContent } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ShowcaseEntry {
  title: string;
  category?: string;
  date?: string;
  location?: string;
  description: string;
  stack?: string[];
  link?: string;
}

export function AdminContent({
  contentList,
}: {
  contentList: WebsiteContent[];
}) {
  const router = useRouter();
  const projectsSec = contentList.find(
    (c) => c.section_key === "projects_showcase"
  );
  const eventsSec = contentList.find(
    (c) => c.section_key === "events_showcase"
  );

  const [projectsTitle, setProjectsTitle] = useState(
    projectsSec?.title || "Digital Solutions & Engineering Capabilities"
  );
  const [projectsSubtitle, setProjectsSubtitle] = useState(
    projectsSec?.subtitle || ""
  );
  const [projectsBody, setProjectsBody] = useState(projectsSec?.body || "");
  const [projectEntries, setProjectEntries] = useState<ShowcaseEntry[]>(
    (projectsSec?.metadata?.entries as ShowcaseEntry[] | undefined) ?? []
  );

  const [eventsTitle, setEventsTitle] = useState(
    eventsSec?.title || "Events & Community Engagement"
  );
  const [eventsSubtitle, setEventsSubtitle] = useState(
    eventsSec?.subtitle || ""
  );
  const [eventsBody, setEventsBody] = useState(eventsSec?.body || "");
  const [eventEntries, setEventEntries] = useState<ShowcaseEntry[]>(
    (eventsSec?.metadata?.entries as ShowcaseEntry[] | undefined) ?? []
  );

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const saveSection = async (
    section_key: string,
    title: string,
    subtitle: string,
    bodyText: string,
    entries: ShowcaseEntry[]
  ) => {
    setSavingKey(section_key);
    setBanner(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section_key,
          title,
          subtitle,
          body: bodyText,
          entries,
          is_published: true,
        }),
      });
      if (!res.ok) {
        setBanner({ type: "error", text: "Failed to save website content." });
      } else {
        setBanner({ type: "success", text: "Website content updated." });
        router.refresh();
      }
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B2545]">
          Website Content Management
        </h2>
        <p className="text-sm text-slate-600">
          Publish verified TECHLURA projects and events or institutional
          collaborations.
        </p>
      </div>

      {banner && (
        <Alert variant={banner.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{banner.text}</AlertDescription>
        </Alert>
      )}

      {/* Projects Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Projects Showcase (/projects)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Section Title</Label>
              <Input
                value={projectsTitle}
                onChange={(e) => setProjectsTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Subtitle</Label>
              <Input
                value={projectsSubtitle}
                onChange={(e) => setProjectsSubtitle(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Introductory Note</Label>
            <Textarea
              rows={2}
              value={projectsBody}
              onChange={(e) => setProjectsBody(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Published Project Entries</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setProjectEntries((prev) => [
                    ...prev,
                    { title: "", category: "Web Application", description: "" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Project
              </Button>
            </div>
            {projectEntries.map((entry, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-sky-100 p-3 space-y-2 bg-sky-50/30"
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Project Title"
                    value={entry.title}
                    onChange={(e) =>
                      setProjectEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Category"
                    value={entry.category || ""}
                    onChange={(e) =>
                      setProjectEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, category: e.target.value }
                            : item
                        )
                      )
                    }
                  />
                </div>
                <Textarea
                  rows={2}
                  placeholder="Verified project description..."
                  value={entry.description}
                  onChange={(e) =>
                    setProjectEntries((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? { ...item, description: e.target.value }
                          : item
                      )
                    )
                  }
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    placeholder="Tech stack (comma-separated, e.g. Next.js, Supabase)"
                    value={(entry.stack || []).join(", ")}
                    onChange={(e) =>
                      setProjectEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? {
                                ...item,
                                stack: e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : item
                        )
                      )
                    }
                  />
                  <Input
                    type="url"
                    placeholder="Optional live URL (https://...)"
                    value={entry.link || ""}
                    onChange={(e) =>
                      setProjectEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, link: e.target.value } : item
                        )
                      )
                    }
                  />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setProjectEntries((prev) =>
                      prev.filter((_, i) => i !== idx)
                    )
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="primary"
            disabled={savingKey === "projects_showcase"}
            onClick={() =>
              saveSection(
                "projects_showcase",
                projectsTitle,
                projectsSubtitle,
                projectsBody,
                projectEntries.filter((e) => e.title.trim())
              )
            }
          >
            {savingKey === "projects_showcase" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Projects Section
          </Button>
        </CardContent>
      </Card>

      {/* Events Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Events &amp; Institutional Collaborations (/events)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Section Title</Label>
              <Input
                value={eventsTitle}
                onChange={(e) => setEventsTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Subtitle</Label>
              <Input
                value={eventsSubtitle}
                onChange={(e) => setEventsSubtitle(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label>Introductory Note</Label>
            <Textarea
              rows={2}
              value={eventsBody}
              onChange={(e) => setEventsBody(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Verified Events / Workshops</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setEventEntries((prev) => [
                    ...prev,
                    { title: "", date: "", location: "", description: "" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Event
              </Button>
            </div>
            {eventEntries.map((ev, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-sky-100 p-3 space-y-2 bg-sky-50/30"
              >
                <div className="grid gap-2 sm:grid-cols-3">
                  <Input
                    placeholder="Event Title"
                    value={ev.title}
                    onChange={(e) =>
                      setEventEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Date"
                    value={ev.date || ""}
                    onChange={(e) =>
                      setEventEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, date: e.target.value } : item
                        )
                      )
                    }
                  />
                  <Input
                    placeholder="Location / Institution"
                    value={ev.location || ""}
                    onChange={(e) =>
                      setEventEntries((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, location: e.target.value }
                            : item
                        )
                      )
                    }
                  />
                </div>
                <Textarea
                  rows={2}
                  placeholder="Event summary..."
                  value={ev.description}
                  onChange={(e) =>
                    setEventEntries((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? { ...item, description: e.target.value }
                          : item
                      )
                    )
                  }
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setEventEntries((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="primary"
            disabled={savingKey === "events_showcase"}
            onClick={() =>
              saveSection(
                "events_showcase",
                eventsTitle,
                eventsSubtitle,
                eventsBody,
                eventEntries.filter((e) => e.title.trim())
              )
            }
          >
            {savingKey === "events_showcase" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Events Section
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
