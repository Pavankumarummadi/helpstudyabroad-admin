"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import {
  ArrowBack,
  Email,
  Phone,
  Business,
  LocationOn,
  Person,
  Cake,
} from "@mui/icons-material";
import AuthGuard from "@/components/AuthGuard";
import SidebarLayout from "@/components/SidebarLayout";
import { useUsersStore } from "@/store";

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, mb: 2 }}>
      <Box sx={{ color: "primary.main", mt: 0.3 }}>{icon}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary" display="block">
          {label}
        </Typography>
        <Typography variant="body1">{value || "—"}</Typography>
      </Box>
    </Box>
  );
}

export default function UserDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { singleUser, loading, error, fetchUserById } = useUsersStore();

  useEffect(() => {
    fetchUserById(Number(params.id));
  }, [params.id, fetchUserById]);

  return (
    <AuthGuard>
      <SidebarLayout>
        <Box sx={{ p: { xs: 2, md: 4 } }}>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => router.push("/users")}
            sx={{ mb: 3 }}
          >
            Back to Users
          </Button>

          {error && <Alert severity="error">{error}</Alert>}

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
              <CircularProgress />
            </Box>
          ) : singleUser ? (
            <Grid container spacing={3}>
              {/* Profile Card */}
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent sx={{ textAlign: "center", py: 4 }}>
                    <Avatar
                      src={singleUser.image}
                      sx={{ width: 100, height: 100, mx: "auto", mb: 2 }}
                    />
                    <Typography variant="h6" fontWeight={700}>
                      {singleUser.firstName} {singleUser.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      @{singleUser.username}
                    </Typography>
                    <Chip
                      label={singleUser.gender}
                      color={singleUser.gender === "male" ? "primary" : "secondary"}
                      size="small"
                      sx={{ mt: 1, textTransform: "capitalize" }}
                    />
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Age: {singleUser.age}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Details Card */}
              <Grid item xs={12} md={8}>
                <Card sx={{ height: "100%" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Contact Information
                    </Typography>
                    <Divider sx={{ mb: 2 }} />

                    <InfoRow icon={<Email fontSize="small" />} label="Email" value={singleUser.email} />
                    <InfoRow icon={<Phone fontSize="small" />} label="Phone" value={singleUser.phone} />
                    <InfoRow
                      icon={<LocationOn fontSize="small" />}
                      label="Location"
                      value={`${singleUser.address?.city}, ${singleUser.address?.state}, ${singleUser.address?.country}`}
                    />

                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      Work
                    </Typography>

                    <InfoRow icon={<Business fontSize="small" />} label="Company" value={singleUser.company?.name} />
                    <InfoRow icon={<Person fontSize="small" />} label="Department" value={singleUser.company?.department} />
                    <InfoRow icon={<Cake fontSize="small" />} label="Age" value={String(singleUser.age)} />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : null}
        </Box>
      </SidebarLayout>
    </AuthGuard>
  );
}
