import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://ssvvxymuhxryscsokcay.supabase.co";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_rdHg5HcZZlBkvY_6bF-QfQ_NgqfYVIe";

export const supabase = createClient(url, key);
export const productImageBucket = "product-images";
