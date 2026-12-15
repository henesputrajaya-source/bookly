import { createContext, useContext } from "react";

export const ConfirmContext = createContext(null);

// Pemakaian:
//   const confirm = useConfirm();
//   const ok = await confirm({
//     title: "Hapus buku?",
//     message: "Buku akan dihapus permanen.",
//     confirmText: "Ya, hapus",
//     tone: "danger", // "danger" (merah) atau "primary" (hijau)
//   });
//   if (!ok) return;
export function useConfirm() {
  const confirm = useContext(ConfirmContext);

  if (!confirm) {
    throw new Error(
      "useConfirm harus dipakai di dalam <ConfirmProvider>."
    );
  }

  return confirm;
}
