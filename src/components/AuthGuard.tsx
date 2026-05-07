"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { useAuthStore } from "@/store";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { token } = useAuthStore();

  useEffect(() => {
    // Redirect to login if no session AND no Zustand token
    if (status === "unauthenticated" && !token) {
      router.replace("/login");
    }
  }, [status, token, router]);

  if (status === "loading") {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <CircularProgress size={48} />
        <Typography color="text.secondary">Loading...</Typography>
      </Box>
    );
  }

  if (!session && !token) return null;

  return <>{children}</>;
}
