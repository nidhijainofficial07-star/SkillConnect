
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

type VerificationDocument = {
  id: string;
  provider_id: string;
  user_id: string;
  kind: string;
  name: string;
  file_name: string;
  storage_path: string;
  status: "not_submitted" | "pending" | "approved" | "rejected";
  uploaded_at: string;
  admin_note: string | null;
};

type ProviderInfo = {
  id: string;
  city: string | null;
  area: string | null;
  profile_data: Record<string, unknown> | null;
};

export function AdminVerifications() {
  const [documents, setDocuments] = useState<VerificationDocument[]>([]);
  const [providers, setProviders] = useState<Record<string, ProviderInfo>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [previewLinks, setPreviewLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);

    try {
      const { data: docs, error: docsError } = await supabase
        .from("provider_verification_docs")
        .select(
          "id, provider_id, user_id, kind, name, file_name, storage_path, status, uploaded_at, admin_note",
        )
        .order("uploaded_at", { ascending: false });

      if (docsError) throw docsError;

      const documentList = (docs ?? []) as VerificationDocument[];
      setDocuments(documentList);

      const providerIds = [
        ...new Set(documentList.map((doc) => doc.provider_id)),
      ];

      if (providerIds.length === 0) {
        setProviders({});
        return;
      }

      const { data: providerRows, error: providerError } = await supabase
        .from("providers")
        .select("id, city, area, profile_data")
        .in("id", providerIds);

      if (providerError) throw providerError;

      const providerMap: Record<string, ProviderInfo> = {};

      for (const provider of (providerRows ?? []) as ProviderInfo[]) {
        providerMap[provider.id] = provider;
      }

      setProviders(providerMap);
    } catch (error) {
      console.error("Failed to load verification documents:", error);
      toast.error("Could not load verification documents.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const openDocument = async (doc: VerificationDocument) => {
    try {
      const { data, error } = await supabase.storage
        .from("provider-documents")
        .createSignedUrl(doc.storage_path, 60);

      if (error) throw error;

      setPreviewLinks((current) => ({
        ...current,
        [doc.id]: data.signedUrl,
      }));
    } catch (error) {
      console.error("Could not open verification document:", error);
      toast.error("Could not generate a document link.");
    }
  };

  const reviewDocument = async (
    doc: VerificationDocument,
    status: "approved" | "rejected",
  ) => {
    setUpdatingId(doc.id);

    try {
      const { error } = await supabase
        .from("provider_verification_docs")
        .update({
          status,
          admin_note: notes[doc.id]?.trim() || null,
        })
        .eq("id", doc.id);

      if (error) throw error;

      toast.success(
        status === "approved"
          ? "Document approved successfully."
          : "Document rejected.",
      );

      await loadDocuments();
    } catch (error) {
      console.error("Could not update verification:", error);
      toast.error("Could not update the document status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getProviderName = (providerId: string) => {
    const profile = providers[providerId]?.profile_data;

    if (!profile) return "Provider";

    const name =
      profile['fullName'] ?? profile['name'] ?? profile.displayName;

    return typeof name === "string" && name.trim()
      ? name
      : "Provider";
  };

  const pendingCount = documents.filter(
    (doc) => doc.status === "pending",
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Provider Verifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review documents submitted by SkillConnect providers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total documents</p>
          <p className="mt-1 text-2xl font-bold">{documents.length}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Pending review</p>
          <p className="mt-1 text-2xl font-bold">{pendingCount}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Approved</p>
          <p className="mt-1 text-2xl font-bold">
            {documents.filter((doc) => doc.status === "approved").length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border p-8 text-center text-muted-foreground">
          Loading verification documents...
        </div>
      ) : documents.length === 0 ? (
        <div className="rounded-xl border p-8 text-center">
          <h2 className="font-semibold">No documents submitted yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Provider verification documents will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => {
            const provider = providers[doc.provider_id];
            const isPending = doc.status === "pending";

            return (
              <div
                key={doc.id}
                className="space-y-4 rounded-xl border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{doc.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {getProviderName(doc.provider_id)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {provider?.city || "City not provided"}
                      {provider?.area ? ` · ${provider.area}` : ""}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      doc.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : doc.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {doc.status.replace("_", " ")}
                  </span>
                </div>

                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-muted-foreground">Document type: </span>
                    {doc.kind.replaceAll("_", " ")}
                  </p>
                  <p>
                    <span className="text-muted-foreground">File: </span>
                    {doc.file_name}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Submitted: </span>
                    {new Date(doc.uploaded_at).toLocaleString()}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Provider ID: </span>
                    {doc.provider_id}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void openDocument(doc)}
                    className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
                  >
                    View document
                  </button>

                  {previewLinks[doc.id] && (
                    <a
                      href={previewLinks[doc.id]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-primary underline"
                    >
                      Open secure document link
                    </a>
                  )}
                </div>

                {doc.admin_note && (
                  <p className="rounded-lg bg-muted p-3 text-sm">
                    <strong>Previous admin note:</strong> {doc.admin_note}
                  </p>
                )}

                {isPending && (
                  <div className="space-y-3 border-t pt-4">
                    <textarea
                      value={notes[doc.id] ?? ""}
                      onChange={(event) =>
                        setNotes((current) => ({
                          ...current,
                          [doc.id]: event.target.value,
                        }))
                      }
                      placeholder="Optional review note for the provider..."
                      rows={2}
                      className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={updatingId === doc.id}
                        onClick={() => void reviewDocument(doc, "approved")}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {updatingId === doc.id ? "Saving..." : "Approve"}
                      </button>

                      <button
                        type="button"
                        disabled={updatingId === doc.id}
                        onClick={() => void reviewDocument(doc, "rejected")}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {updatingId === doc.id ? "Saving..." : "Reject"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
