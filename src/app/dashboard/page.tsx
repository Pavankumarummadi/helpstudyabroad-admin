"use client";

import { useEffect, useState, memo } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Paper,
} from "@mui/material";
import {
  People,
  ShoppingBag,
  TrendingUp,
  Star,
} from "@mui/icons-material";
import AuthGuard from "@/components/AuthGuard";
import SidebarLayout from "@/components/SidebarLayout";
import { useAuthStore } from "@/store";

interface Stat {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
}

const StatCard = memo(function StatCard({ stat }: { stat: Stat }) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {stat.label}
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {stat.value}
            </Typography>
          </Box>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background: stat.color,
              color: "white",
              display: "flex",
              alignItems: "center",
            }}
          >
            {stat.icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
});

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, productsRes] = await Promise.all([
          fetch("https://dummyjson.com/users?limit=1"),
          fetch("https://dummyjson.com/products?limit=1"),
        ]);
        const usersData = await usersRes.json();
        const productsData = await productsRes.json();

        setStats([
          {
            label: "Total Users",
            value: usersData.total.toLocaleString(),
            icon: <People />,
            color: "linear-gradient(135deg, #1a73e8, #0d47a1)",
          },
          {
            label: "Total Products",
            value: productsData.total.toLocaleString(),
            icon: <ShoppingBag />,
            color: "linear-gradient(135deg, #e91e63, #880e4f)",
          },
          {
            label: "Avg Rating",
            value: "4.2",
            icon: <Star />,
            color: "linear-gradient(135deg, #ff9800, #e65100)",
          },
          {
            label: "Active Sessions",
            value: "1",
            icon: <TrendingUp />,
            color: "linear-gradient(135deg, #4caf50, #1b5e20)",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <AuthGuard>
      <SidebarLayout>
        <Box sx={{ p: { xs: 2, md: 4 } }}>
          {/* Welcome */}
          <Paper
            sx={{
              p: 3,
              mb: 4,
              background: "linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%)",
              color: "white",
              borderRadius: 3,
            }}
          >
            <Typography variant="h5" fontWeight={700}>
              Welcome back, {user?.firstName || "Admin"}! 👋
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.85, mt: 0.5 }}>
              Here&apos;s an overview of your platform today.
            </Typography>
          </Paper>

          {/* Stats */}
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              {stats.map((stat) => (
                <Grid item xs={12} sm={6} md={3} key={stat.label}>
                  <StatCard stat={stat} />
                </Grid>
              ))}
            </Grid>
          )}

          {/* Info */}
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              Quick Start
            </Typography>
            <Grid container spacing={2}>
              {[
                { label: "Manage Users", desc: "View, search and browse all users", href: "/users" },
                { label: "Browse Products", desc: "Explore products with filters", href: "/products" },
              ].map((item) => (
                <Grid item xs={12} sm={6} key={item.label}>
                  <Card
                    sx={{
                      cursor: "pointer",
                      transition: "transform 0.2s, box-shadow 0.2s",
                      "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
                    }}
                    onClick={() => window.location.href = item.href}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" fontWeight={600} gutterBottom>
                        {item.label}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.desc}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Box>
      </SidebarLayout>
    </AuthGuard>
  );
}
