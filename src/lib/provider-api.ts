
import { supabase } from "@/lib/supabase";
import type { Provider } from "@/lib/types";

export async function saveProviderProfile(
  userId: string,
  address: string,
  provider: Provider,
) {
  // Keep verification documents out of publicly readable profile_data.
  const publicProfileData = {
    ...provider,
    verification: {
      ...provider.verification,
      docs: [],
    },
  };

  // Save private address in the user's profile.
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      address: address.trim(),
      full_name: provider.name,
    })
    .eq("id", userId);

  if (profileError) throw profileError;

  // Save searchable provider details.
  const { error: providerError } = await supabase
    .from("providers")
    .upsert(
      {
        id: provider.id,
        user_id: userId,
        category_id: provider.categoryId,
        city: provider.city,
        area: provider.area,
        starting_price: provider.startingPrice,
        max_price: provider.priceRange[1],
        offers_quick_service: provider.offersQuickService,
        online: provider.online,
        status: provider.status,
        onboarding_complete: provider.onboardingComplete,
        profile_data: publicProfileData,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );

  if (providerError) throw providerError;

  // Save verification document metadata in the private table.
  const verificationDocs = provider.verification.docs
    .filter((doc) => doc.storagePath)
    .map((doc) => ({
      id: doc.id,
      provider_id: provider.id,
      user_id: userId,
      kind: doc.kind,
      name: doc.name,
      file_name: doc.fileName,
      storage_path: doc.storagePath!,
      status: doc.status,
      uploaded_at: doc.uploadedAt,
      admin_note: doc.adminNote ?? null,
    }));

  if (verificationDocs.length > 0) {
    const { error: docsError } = await supabase
  .from("provider_verification_docs")
  .insert(verificationDocs);

    if (docsError) throw docsError;
  }
}
